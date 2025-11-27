require("dotenv").config();

console.log("CREDENCIALES CARGADAS:");
console.log("USER:", process.env.VISA_USER);
console.log("PASS:", process.env.VISA_PASSWORD);

const express = require("express");
const fs = require("fs");
const https = require("https");
const path = require("path");

const app = express();


app.use(express.static(path.join(__dirname, "../public")));
app.use(express.json());

const { callVisa } = require("./visaClient");

app.post("/visa/pav", async (req, res) => {
  const { primaryAccountNumber, cardExpiryMonth, cardExpiryYear, cvv2 } = req.body;

  const payload = {
    primaryAccountNumber,
    cardExpiryDate: {
      month: cardExpiryMonth,
      year: cardExpiryYear
    },
    cardCvv2Value: cvv2,
    addressVerificationData: {
      street: "801 Metro Center Blv",
      postalCode: "94404"
    }
  };

  const result = await callVisa("/pav/v1/cardvalidation", payload);
  res.json(result);
});

app.post("/visa/direct", async (req, res) => {
  const { senderAccountNumber, recipientAccountNumber, amount, transactionCurrencyCode } = req.body;

  const now = new Date().toISOString().slice(0, 19).replace("T", " ");

  const payload = {
    systemsTraceAuditNumber: "451018",
    retrievalReferenceNumber: "412770451018",
    localTransactionDateTime: now,
    acquiringBin: "408999",
    acquirerCountryCode: "840",
    senderAccountNumber,
    senderCountryCode: "840",
    transactionCurrencyCode,
    amount,
    senderName: "Test Sender",
    recipientName: "Test Recipient",
    recipientPrimaryAccountNumber: recipientAccountNumber,
    merchantCategoryCode: "6012",
    cardAcceptor: {
      name: "Visa Test Merchant",
      terminalId: "TID-001",
      idCode: "CA-IDCode",
      address: {
        country: "USA",
        county: "San Mateo",
        state: "CA",
        zipCode: "94404"
      }
    },
    sourceOfFundsCode: "05"
  };

  const result = await callVisa("/visadirect/fundstransfer/v1/pushfundstransactions", payload);
  res.json(result);
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

app.listen(process.env.PORT || 4000, () => {
  console.log(`Servidor FULL levantado en http://localhost:${process.env.PORT || 4000}`);
});
