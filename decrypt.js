
const fs = require("fs");
const crypto = require("crypto");

const data = fs.readFileSync("./candidate-dossier.enc");
const key = Buffer.from(
    fs.readFileSync("./candidate-key.hex", "utf8").trim(),
    "hex"
);

const iv = data.subarray(0, 12);
const authTag = data.subarray(12, 28);
const encrypted = data.subarray(28);

const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);

decipher.setAuthTag(authTag);

const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final()
]);

fs.writeFileSync("candidate-dossier-decrypted.zip", decrypted);

console.log("Dossier decrypted successfully.");
