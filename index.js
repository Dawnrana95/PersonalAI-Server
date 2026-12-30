const { GoogleGenAI } = require('@google/genai');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const ai = new GoogleGenAI({ apiKey: process.env.Ai_secret_Key });

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.send('Personal AI Server is running!');
});

app.post('/chat', async (req, res) => {
  try {
    const { message, history } = req.body || {};

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // The app sends only the active chat's conversation history.
    const safeHistory = Array.isArray(history)
      ? history
          .filter(item =>
            item &&
            (item.role === 'user' || item.role === 'model') &&
            typeof item.text === 'string' &&
            item.text.trim()
          )
          .slice(-30)
      : [];

    const last = safeHistory[safeHistory.length - 1];
    if (!last || last.role !== 'user' || last.text.trim() !== message.trim()) {
      safeHistory.push({ role: 'user', text: message.trim() });
    }

    const contents = safeHistory.map(item => ({
      role: item.role,
      parts: [{ text: item.text }],
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents,
      config: {
        systemInstruction: `
You are Rana1.0, a personal AI assistant.
- Be polite, intelligent, friendly, and helpful.
- Reply in Bangla when the user speaks Bangla.
- Reply in English when the user speaks English.
- Keep answers clear and concise unless more detail is requested.
- Help with programming and daily tasks.
- Use earlier messages in this conversation as context.
- Do not claim to remember information that is not present in the conversation.
        `.trim(),
      },
    });

    res.json({ reply: response.text || 'দুঃখিত, কোনো উত্তর তৈরি করা যায়নি।' });
  } catch (error) {
    console.error('GoogleGenAI Error:', error);
    res.status(500).json({
      reply: 'দুঃখিত, আমি এখন উত্তর দিতে পারছি না।',
    });
  }
});

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
