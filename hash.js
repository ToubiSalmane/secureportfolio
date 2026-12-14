const fs = require("fs");
const { keccak256 } = require("ethers");

const file = fs.readFileSync("./candidate-dossier.enc");

const hash = keccak256(file);

console.log("Portfolio hash:", hash);
