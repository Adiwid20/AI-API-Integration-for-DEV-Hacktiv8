
import express from 'express';
import cors from 'cors';
// import multer from 'multer';
import { GoogleGenAI } from '@google/genai';

import 'dotenv/config';



const app = express();
const ai = new GoogleGenAI({});



app.use(cors());
// app.use(multer());
app.use(express.json());
app.use(express.static('public'));

// endpoint POST /chat
app.post(
  '/chat', // http://localhost:[PORT]/chat
  async (req, res) => {
    const { body } = req;
    const { conversation } = body;


    if (!conversation || !Array.isArray(conversation)) {
      res.status(400).json({
        message: "Percakapan harus valid!",
        data: null,
        success: false
      });
      return;
    }

    
    const conversationIsValid = conversation.every((message) => {
      // kondisi pertama -- message harus truthy
      if (!message) return false;

      
      if (typeof message !== 'object' || Array.isArray(message)) return false;

      
      const keys = Object.keys(message);
      const keyLengthIsValid = keys.length === 2;
      const keyContainsValidName = keys.every(key => ['role', 'text'].includes(key));

      if (!keyLengthIsValid || !keyContainsValidName) return false;

      const { role, text } = message;
      const roleIsValid = ['user', 'model'].includes(role);
      const textIsValid = typeof text === 'string';

      if (!roleIsValid || !textIsValid) return false;

      // selebihnya...

      return true;
    });

    if (!conversationIsValid) {
      res.status(400).json({
        message: "Percakapan harus valid!",
        data: null,
        success: false
      });
      return;
    }

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }]
    }));

    
    try {
      
      const aiResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents
      });

      res.status(200).json({
        success: true,
        data: aiResponse.text,
        message: "Berhasil ditanggapi oleh Google Gemini Flash!"
      });
    } catch (e) {
      console.log(e);
      res.status(500).json({
        success: false,
        data: null,
        message: e.message || "Ada masalah di server gan!"
      })
    }
  }
);


app.listen(3000, () => {
  console.log("I LOVE YOU 3000");
});