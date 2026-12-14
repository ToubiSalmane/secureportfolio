
const fs = require("fs");
const crypto = require("crypto");

const key = crypto.randomBytes(32);
const iv = crypto.randomBytes(12);

const data = fs.readFileSync("./candidate.zip");

const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

const encrypted = Buffer.concat([
    cipher.update(data),
    cipher.final()
]);

const authTag = cipher.getAuthTag();

const output = Buffer.concat([iv, authTag, encrypted]);

fs.writeFileSync("candidate-dossier.enc", output);
fs.writeFileSync("candidate-key.hex", key.toString("hex"));

console.log("Encryption completed.");
console.log("Encrypted file: candidate-dossier.enc");
console.log("Secret key: candidate-key.hex");
