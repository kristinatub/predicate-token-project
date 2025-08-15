import express from 'express';
import cors from 'cors';
import { packFunctionArgs, signaturesToBytes } from '@predicate/core';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Predicate API configuration
const PREDICATE_API_URL = 'https://api.predicate.io/v1/task';
const PREDICATE_API_KEY = process.env.PREDICATE_API_KEY;
const POLICY_ID = process.env.POLICY_ID || 'x-nest-prod-005';

// Helper function to convert signature array to hex string
function convertSignatureToHex(signatureArray: any): string {
    if (Array.isArray(signatureArray)) {
        // If it's already an array of numbers, convert to hex
        return '0x' + signatureArray.map((byte: number) => byte.toString(16).padStart(2, '0')).join('');
    } else if (typeof signatureArray === 'object') {
        // If it's an object with numbered keys, convert to hex
        const bytes = Object.values(signatureArray).map((byte: any) => parseInt(byte));
        return '0x' + bytes.map((byte: number) => byte.toString(16).padStart(2, '0')).join('');
    }
    return signatureArray; // Return as-is if it's already a string
}

// Create individual route that returns predicate attestation
app.post('/api/predicate/evaluate', async (req, res) => {
    const { from, to, functionArgs } = req.body;
    
    try {
        console.log('Received request:', { from, to, functionArgs });
        
        // Encode the private function that is invoked by the Predicate function
        const data = packFunctionArgs("_sendCoin(address,uint256)", functionArgs);
        console.log('Encoded data:', data);
        
        const request = {
            from: from,
            to: to,
            data: data,
            msg_value: '0',
            chain_id: 98866,
            policy_id: POLICY_ID
        };

        console.log('Sending to Predicate API:', JSON.stringify(request, null, 2));

        const response = await fetch(PREDICATE_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': PREDICATE_API_KEY!
            },
            body: JSON.stringify(request)
        });

        console.log('Predicate API response status:', response.status);
        const evaluationResult = await response.json();
        console.log('Predicate API response:', JSON.stringify(evaluationResult, null, 2));
        
        if (!evaluationResult.is_compliant) {
            return res.status(400).json({ 
                error: 'Transaction not compliant',
                result: evaluationResult 
            });
        }

        const predicateMessage = signaturesToBytes(evaluationResult);
        
        // Convert signatures to proper hex format
        if (predicateMessage.signatures && Array.isArray(predicateMessage.signatures)) {
            predicateMessage.signatures = predicateMessage.signatures.map(convertSignatureToHex) as any;
        }
        
        console.log('Predicate message:', JSON.stringify(predicateMessage, null, 2));
        res.json({ predicateMessage });
        
    } catch (error) {
        console.error('Error in /api/predicate/evaluate:', error);
        res.status(500).json({ error: 'Failed to evaluate policy' });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});