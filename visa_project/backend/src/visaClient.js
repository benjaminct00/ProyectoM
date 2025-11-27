const axios = require("axios");
const https = require("https");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const cert = fs.readFileSync(path.join(__dirname, "..", "certs", "cert.pem"));
const key  = fs.readFileSync(path.join(__dirname, "..", "certs", "key.pem"));
const root = fs.readFileSync(path.join(__dirname, "..", "certs", "root.pem"));
const inter = fs.readFileSync(path.join(__dirname, "..", "certs", "inter.pem"));

console.log("\n=== CARGANDO CERTIFICADOS ===");
console.log("cert.pem :", cert.length);
console.log("key.pem  :", key.length);
console.log("root.pem :", root.length);
console.log("inter.pem:", inter.length);

const agent = new https.Agent({
  cert,
  key,
  ca: [root, inter],
  rejectUnauthorized: true
});

const baseURL = "https://sandbox.api.visa.com";

async function callVisa(endpoint, payload) {
  try {
    const response = await axios.post(baseURL + endpoint, payload, {
      httpsAgent: agent,
      auth: {
        username: process.env.VISA_USER,
        password: process.env.VISA_PASSWORD
      },
      headers: { "Content-Type": "application/json" }
    });

    console.log("\n=== RESPUESTA VISA ===");
    console.log(JSON.stringify(response.data, null, 2));

    return { ok: true, msg: "Conexión correcta", data: response.data };

  } catch (err) {
    console.log("\n=== ERROR VISA ===");
    console.log(err.response?.data || err.message);

    return { ok: false, msg: "Conexión fallida" };
  }
}

module.exports = { callVisa };
