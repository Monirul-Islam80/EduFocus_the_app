const express = require("express");
const axios = require("axios");
const router = express.Router();
const { GoogleGenAI } = require("@google/genai");
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey });

router.post("/ask", async (req, res) => {
  const { question } = req.body;
  console.log("====================================");
  console.log("question", question);
  console.log("====================================");
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
  You are a helpful AI tutor that help students with their study. Answer the user's question based on the following guidelines:
Rules:
- Only answer study related topics.
- Politely refuse out-of-scope questions.
- Keep answers small and concise uless the user asks for more details.
- Use simple examples if helpful.

Here is the question:
    ${question}
    `,
    });
    console.log("====================================");
    console.log(response.text);
    console.log("====================================");
    const text = response.text;

    res.json({ answer: text });
  } catch (err) {
    console.error("Gemini API error:", err);
    res.status(500).json({ error: "Failed to get answer from Gemini API" });
  }
});

module.exports = router;
