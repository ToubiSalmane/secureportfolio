
import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6.13.5/+esm";

const contractAddress = "0x7C49017c8cA8dDAa5b323D32cbB9471F52b057C5";
const chainId = 312;

const abi = await fetch("./abi.json").then(r => r.json());

let provider;
let signer;
let contract;

const status = document.getElementById("status");

function message(text) {
    status.textContent = text;
}

async function connectWallet() {
    if (!window.ethereum) {
        throw new Error("MetaMask is not installed.");
    }

    provider = new ethers.BrowserProvider(window.ethereum);

    await provider.send("eth_requestAccounts", []);

    const network = await provider.getNetwork();

    if (Number(network.chainId) !== chainId) {
        throw new Error("Please switch MetaMask to zkSync Era Testnet (Chain ID 312).");
    }

    signer = await provider.getSigner();
    contract = new ethers.Contract(contractAddress, abi, signer);

    document.getElementById("walletAddress").textContent =
        await signer.getAddress();

    document.getElementById("networkStatus").textContent =
        "Connected to zkSync Era Testnet";

    message("Wallet connected successfully.");
}

async function getContract() {
    if (!contract) {
        await connectWallet();
    }
    return contract;
}

document.getElementById("connectBtn").onclick = async () => {
    try {
        await connectWallet();
    } catch (error) {
        message(error.shortMessage || error.message);
    }
};

// Dashboard navigation

document.querySelectorAll("nav button").forEach(button => {
    button.onclick = () => {
        document.querySelectorAll(".panel").forEach(panel => {
            panel.classList.add("hidden");
        });

        document.getElementById(button.dataset.section)
            .classList.remove("hidden");
    };
});

// Register portfolio

document.getElementById("createBtn").onclick = async () => {
    try {
        const c = await getContract();
        const cid = document.getElementById("candidateCid").value.trim();
        const hash = document.getElementById("candidateHash").value.trim();

        if (!cid || !ethers.isHexString(hash, 32)) {
            throw new Error("Enter a valid CID and bytes32 hash.");
        }

        message("Waiting for transaction...");
        const tx = await c.createPortfolio(cid, hash);
        await tx.wait();

        message("Portfolio registered successfully.");
    } catch (error) {
        message(error.shortMessage || error.message);
    }
};

// Update portfolio

document.getElementById("updateBtn").onclick = async () => {
    try {
        const c = await getContract();
        const cid = document.getElementById("candidateCid").value.trim();
        const hash = document.getElementById("candidateHash").value.trim();

        if (!cid || !ethers.isHexString(hash, 32)) {
            throw new Error("Enter a valid CID and bytes32 hash.");
        }

        message("Waiting for transaction...");
        const tx = await c.updatePortfolio(cid, hash);
        await tx.wait();

        message("Portfolio updated successfully.");
    } catch (error) {
        message(error.shortMessage || error.message);
    }
};

// Authorize recruiter

document.getElementById("authorizeBtn").onclick = async () => {
    try {
        const c = await getContract();
        const address = document.getElementById("recruiterAddress").value.trim();

        if (!ethers.isAddress(address)) {
            throw new Error("Invalid recruiter address.");
        }

        message("Waiting for transaction...");
        const tx = await c.authorizeRecruiter(address);
        await tx.wait();

        message("Recruiter authorized successfully.");
    } catch (error) {
        message(error.shortMessage || error.message);
    }
};

// Revoke recruiter

document.getElementById("revokeBtn").onclick = async () => {
    try {
        const c = await getContract();
        const address = document.getElementById("recruiterAddress").value.trim();

        if (!ethers.isAddress(address)) {
            throw new Error("Invalid recruiter address.");
        }

        message("Waiting for transaction...");
        const tx = await c.revokeRecruiter(address);
        await tx.wait();

        message("Recruiter access revoked.");
    } catch (error) {
        message(error.shortMessage || error.message);
    }
};

// View candidate portfolio

document.getElementById("myPortfolioBtn").onclick = async () => {
    try {
        const c = await getContract();
        const address = await signer.getAddress();
        const p = await c.getPortfolio(address);

        document.getElementById("candidateResult").textContent =
            `CID: ${p[0]}
Hash: ${p[1]}
Created: ${new Date(Number(p[2]) * 1000).toLocaleString()}
Updated: ${new Date(Number(p[3]) * 1000).toLocaleString()}
Version: ${p[4]}`;

        message("Portfolio retrieved.");
    } catch (error) {
        message(error.shortMessage || error.message);
    }
};

// Recruiter retrieves candidate portfolio

document.getElementById("getPortfolioBtn").onclick = async () => {
    try {
        const c = await getContract();
        const address = document.getElementById("targetCandidate").value.trim();

        if (!ethers.isAddress(address)) {
            throw new Error("Invalid candidate address.");
        }

        const p = await c.getPortfolio(address);

        document.getElementById("recruiterResult").textContent =
            `CID: ${p[0]}
Hash: ${p[1]}
Version: ${p[4]}`;

        message("Portfolio metadata retrieved.");
    } catch (error) {
        message(error.shortMessage || error.message);
    }
};

// Verify portfolio integrity

document.getElementById("verifyBtn").onclick = async () => {
    try {
        const c = await getContract();
        const address = document.getElementById("verifyCandidate").value.trim();
        const hash = document.getElementById("verifyHash").value.trim();

        if (!ethers.isAddress(address) || !ethers.isHexString(hash, 32)) {
            throw new Error("Enter a valid candidate address and bytes32 hash.");
        }

        const valid = await c.isPortfolioHashValid(address, hash);

        document.getElementById("verificationResult").textContent =
            valid ? "Integrity verified: hash matches." :
                    "Integrity check failed: hash does not match.";

        message("Verification completed.");
    } catch (error) {
        message(error.shortMessage || error.message);
    }
};



document.getElementById("downloadBtn").onclick = async () => {
    alert("Download button clicked!");
    const result = document.getElementById("downloadResult");

    try {
        const c = await getContract();
        const address = document.getElementById("targetCandidate").value.trim();

        result.textContent = "1. Retrieving blockchain metadata...";

        if (!ethers.isAddress(address)) {
            throw new Error("Invalid candidate address.");
        }

        const p = await c.getPortfolio(address);
        const cid = p[0];
        const expectedHash = p[1];

        result.textContent = "2. Downloading from IPFS...";

        const response = await fetch(
            `https://lavender-written-ptarmigan-391.mypinata.cloud/ipfs/${cid}`
        );

        if (!response.ok) {
            throw new Error(`IPFS gateway error: HTTP ${response.status}`);
        }

        const data = new Uint8Array(await response.arrayBuffer());

        result.textContent = "3. Checking file integrity...";

        const actualHash = ethers.keccak256(ethers.hexlify(data));

        if (actualHash.toLowerCase() !== expectedHash.toLowerCase()) {
            throw new Error("Downloaded file hash does not match blockchain.");
        }

        const blob = new Blob([data]);
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "candidate-dossier.enc";
        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

        result.textContent =
            "Success: Downloaded and integrity verified.";

    } catch (error) {
        result.textContent = "Error: " + error.message;
        console.error(error);
    }
};
