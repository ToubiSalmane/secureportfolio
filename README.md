# SecurePortfolio

A decentralized application for secure professional portfolio management and recruitment.

## Technologies

- Solidity
- Remix IDE
- MetaMask
- zkSync Era Testnet (Chain ID: 312)
- IPFS / Pinata
- AES-256-GCM
- Keccak-256
- HTML, CSS, JavaScript
- Ethers.js

## Features

- Portfolio registration and updates.
- AES-256-GCM dossier encryption.
- Decentralized storage using IPFS.
- Blockchain-based recruiter authorization and revocation.
- IPFS dossier download.
- Keccak-256 integrity verification.
- Local dossier decryption.

## Smart Contract

- Network: zkSync Era Testnet
- Contract address: `0x7C49017c8cA8dDAa5b323D32cbB9471F52b057C5`

## Installation

Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
cd secureportfolio
```

Install dependencies:

```bash
npm install
```

## Running the Application

Start the frontend:

```bash
npx http-server frontend -p 5500
```

Open:

`http://localhost:5500`

Connect MetaMask using the zkSync Era Testnet network.

## Security

- Encryption keys are stored locally and must never be uploaded to GitHub.
- Only encrypted dossiers are uploaded to IPFS.
- Blockchain stores portfolio metadata and access permissions.
- Integrity is checked using Keccak-256.

**Note:** Revoking blockchain access does not invalidate previously shared IPFS CIDs or downloaded files.

## Academic Project

Developed as part of the SecurePortfolio blockchain workshop.