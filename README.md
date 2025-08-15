# Predicate Token Project

A React frontend application that integrates with Predicate API for secure token transfers with policy validation.

## Features

- 🔐 MetaMask wallet integration
- 🛡️ Predicate policy validation for transactions
- 💰 Token transfer functionality
- 🎨 Modern, responsive UI
- 🔄 Real-time balance updates

## Prerequisites

- Node.js (v16 or higher)
- MetaMask browser extension
- Predicate API key
- Deployed TestToken contract on Plume network

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Create a `.env` file in the root directory:

```bash
cp env.example .env
```

Edit `.env` and add your configuration:

```env
# Predicate API Configuration
PREDICATE_API_KEY=your_actual_predicate_api_key_here

# Server Configuration
PORT=5000

# Contract Configuration (update with your deployed contract address)
CONTRACT_ADDRESS=0x00000000000E1A99dDDd5610111884278BDBda1D

# Network Configuration
PLUME_RPC_URL=https://rpc.plume.org
```

### 3. Update Contract Address

In `src/App.jsx`, update the `CONTRACT_ADDRESS` constant with your deployed contract address:

```javascript
const CONTRACT_ADDRESS = 'your_deployed_contract_address_here'
```

### 4. Update Contract ABI (if needed)

If your contract ABI differs from the default, update the `TEST_TOKEN_ABI` in `src/App.jsx`.

## Running the Application

### Development Mode (Frontend + Backend)

```bash
npm run dev:full
```

This will start both the backend server (port 5000) and frontend development server (port 3000).

### Frontend Only

```bash
npm run dev
```

### Backend Only

```bash
npm run server
```

### Production Build

```bash
npm run build
npm run preview
```

## Usage

1. **Connect Wallet**: Click "Connect Wallet" to connect your MetaMask wallet
2. **View Balance**: Your token balance will be displayed
3. **Send Tokens**: 
   - Enter the receiver's address
   - Enter the amount to send
   - Click "Send Tokens"
4. **Policy Validation**: The transaction will be validated through the Predicate API before execution

## API Endpoints

### Backend Server (Port 5000)

- `POST /api/predicate/evaluate` - Evaluate transaction with Predicate API
- `GET /api/health` - Health check endpoint

### Frontend Proxy

The frontend automatically proxies `/api/*` requests to the backend server.

## Project Structure

```
predicate-token-project/
├── src/
│   ├── App.jsx          # Main React component
│   ├── App.css          # Component styles
│   ├── main.jsx         # React entry point
│   └── index.css        # Global styles
├── server.js            # Backend Express server
├── vite.config.js       # Vite configuration
├── package.json         # Dependencies and scripts
├── env.example          # Environment variables template
└── README.md           # This file
```

## Troubleshooting

### Common Issues

1. **MetaMask not detected**: Ensure MetaMask is installed and unlocked
2. **Contract not found**: Verify the contract address is correct and deployed
3. **Predicate API errors**: Check your API key and network connectivity
4. **Transaction failures**: Ensure you have sufficient balance and gas

### Debug Mode

Enable browser developer tools to see detailed error messages and API responses.

## Security Notes

- Never commit your `.env` file to version control
- Keep your Predicate API key secure
- Always validate transactions on the frontend before submission
- Use HTTPS in production

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

ISC
