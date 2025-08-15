import React, { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import detectEthereumProvider from '@metamask/detect-provider'
import './App.css'

// Simplified contract ABI
const contractABI = [
  "function sendCoin(address _receiver, uint256 _amount, tuple(string taskId, uint256 expireByBlockNumber, address[] signerAddresses, bytes[] signatures) _message) external payable",
  "function balances(address) external view returns (uint256)"
]

function App() {
  const [account, setAccount] = useState(null)
  const [provider, setProvider] = useState(null)
  const [contract, setContract] = useState(null)
  const [receiverAddress, setReceiverAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Contract address - pulled from environment variables
  const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '0x205Fc6648d6D9461165D95E2BB14B41ABd313CCb'

  useEffect(() => {
    initializeProvider()
  }, [])

  const initializeProvider = async () => {
    try {
      const detectedProvider = await detectEthereumProvider()
      
      if (detectedProvider) {
        setProvider(detectedProvider)
        
        // Check if already connected
        const accounts = await detectedProvider.request({ method: 'eth_accounts' })
        if (accounts.length > 0) {
          setAccount(accounts[0])
          initializeContract(detectedProvider, accounts[0])
        }
      } else {
        setError('Please install MetaMask!')
      }
    } catch (error) {
      console.error('Error initializing provider:', error)
      setError('Failed to initialize provider')
    }
  }

  const initializeContract = async (provider, account) => {
    try {
      const ethersProvider = new ethers.BrowserProvider(provider)
      const signer = await ethersProvider.getSigner()
      const contractInstance = new ethers.Contract(CONTRACT_ADDRESS, contractABI, signer)
      setContract(contractInstance)
    } catch (error) {
      console.error('Error initializing contract:', error)
      setError('Failed to initialize contract')
    }
  }

  const connectWallet = async () => {
    try {
      setError('')
      setLoading(true)
      
      const accounts = await provider.request({ 
        method: 'eth_requestAccounts'
      })
      
      setAccount(accounts[0])
      await initializeContract(provider, accounts[0])
      setLoading(false)
      
    } catch (error) {
      console.error('Error connecting wallet:', error)
      setError('Failed to connect wallet')
      setLoading(false)
    }
  }

  const sendCoin = async () => {
    if (!receiverAddress || !amount) {
      setError('Please fill in all fields')
      return
    }

    if (!ethers.isAddress(receiverAddress)) {
      setError('Invalid receiver address')
      return
    }

    try {
      setError('')
      setSuccess('')
      setLoading(true)

      // Fetch attestation from your backend
      const response = await fetch('/api/predicate/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: account,
          to: CONTRACT_ADDRESS,
          functionArgs: [receiverAddress, amount]
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Backend error: ${errorData.error}`);
      }

      const { predicateMessage } = await response.json();

      console.log('Predicate message received:', JSON.stringify(predicateMessage, null, 2));

      // Submit transaction with predicate message
      const txArgs = [
        predicateMessage.taskId,
        predicateMessage.expireByBlockNumber,
        predicateMessage.signerAddresses,
        predicateMessage.signatures
      ];
      
      console.log('Transaction arguments being sent to contract:', JSON.stringify(txArgs, null, 2));
      console.log('Contract address:', CONTRACT_ADDRESS);
      console.log('Receiver address:', receiverAddress);
      console.log('Amount:', amount);

      const tx = await contract.sendCoin(
        receiverAddress,
        amount,
        txArgs
      );

      await tx.wait()
      
      setSuccess('Transaction successful!')
      setReceiverAddress('')
      setAmount('')
      
    } catch (error) {
      console.error('Error sending coin:', error)
      setError(error.message || 'Failed to send coin')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="App">
      <header className="App-header">
        <h1>Predicate Token App</h1>
        
        {!account ? (
          <div className="connect-section">
            <p>Connect your MetaMask wallet to start</p>
            <button 
              onClick={connectWallet} 
              disabled={loading}
              className="connect-button"
            >
              {loading ? 'Connecting...' : 'Connect Wallet'}
            </button>
          </div>
        ) : (
          <div className="main-content">
            <div className="account-info">
              <p>Connected: {account}</p>
            </div>

            <div className="transfer-section">
              <h2>Send Tokens</h2>
              
              <div className="input-group">
                <label>Receiver Address:</label>
                <input
                  type="text"
                  value={receiverAddress}
                  onChange={(e) => setReceiverAddress(e.target.value)}
                  placeholder="0x..."
                  disabled={loading}
                />
              </div>

              <div className="input-group">
                <label>Amount:</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.0"
                  disabled={loading}
                />
              </div>

              <button 
                onClick={sendCoin} 
                disabled={loading || !receiverAddress || !amount}
                className="send-button"
              >
                {loading ? 'Processing...' : 'Send Tokens'}
              </button>
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            {success && (
              <div className="success-message">
                {success}
              </div>
            )}
          </div>
        )}
      </header>
    </div>
  )
}

export default App
