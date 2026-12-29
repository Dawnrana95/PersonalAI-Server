const { GoogleGenAI } = require('@google/genai');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

const ai = new GoogleGenAI({
    apiKey: process.env.Ai_secret_Key,
});


app.use(cors());
app.use(express.json());


// Test route
app.get('/', (req, res) => {
    res.send('Personal AI Server is running!');
});

// Chat API
app.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({
                error: 'Message is required'
            });
        }

        const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: `
        You are Personal AI, a helpful assistant inspired by Rana1.0.

        Your personality:
        - Be polite, intelligent, and friendly.
        - Reply in Bangla when the user speaks Bangla.
        - Reply in English when the user speaks English.
        - Keep answers clear and concise.
        -  Help with programming and daily tasks.

        User message: ${message}
        `,
        });

        res.json({
            reply: response.text
        });

    } catch (error) {
        console.log('GoogleGenAI Error:', error.message);

        res.status(500).json({
            reply: 'দুঃখিত, আমি এখন উত্তর দিতে পারছি না।'
        });
    }
});

// Local server start
if (require.main === module) {
    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
