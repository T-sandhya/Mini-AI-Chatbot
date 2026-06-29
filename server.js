const express = require("express");
const dotenv = require("dotenv");
const { GoogleGenAI } = require("@google/genai");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));
app.use(express.json());

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

// Conversation memory (lives until server restarts)
let history = [];
let memory = {};


app.post("/chat", async (req, res) => {

    const userMessage = req.body.message.trim();

    if (!userMessage) {
        return res.json({
            reply: "Please enter a message."
        });
    }

    const lowerMessage = userMessage.toLowerCase();


    if (lowerMessage === "hi" || lowerMessage === "hello" || lowerMessage === "hey") {
        return res.json({
            reply: "Hello 👋 How can I help you today?"
        });
    }

    if (lowerMessage === "how are you") {
        return res.json({
            reply: "I'm doing great! 😊 What can I help you with?"
        });
    }

    if (lowerMessage === "bye") {
        return res.json({
            reply: "Goodbye 👋 Have a wonderful day!"
        });
    }

    if (lowerMessage === "thank you" || lowerMessage === "thanks") {
        return res.json({
            reply: "You're welcome 😊"
        });
    }

    if (lowerMessage === "who are you") {
        return res.json({
            reply: "I'm an AI chatbot built using HTML, CSS, JavaScript, Node.js, Express.js and Google Gemini API."
        });
    }

    if (lowerMessage === "what is your name") {
        return res.json({
            reply: "My name is Mini AI Chatbot 🤖"
        });
    }

    if (lowerMessage === "date") {
        return res.json({
            reply: new Date().toDateString()
        });
    }

    if (lowerMessage === "time") {
        return res.json({
            reply: new Date().toLocaleTimeString()
        });
    }

    // Calculator
    const math = lowerMessage.match(/^(\d+)\s*([\+\-\*\/])\s*(\d+)$/);

    if (math) {

        const a = Number(math[1]);
        const op = math[2];
        const b = Number(math[3]);

        let ans;

        switch (op) {
            case "+":
                ans = a + b;
                break;
            case "-":
                ans = a - b;
                break;
            case "*":
                ans = a * b;
                break;
            case "/":
                ans = b !== 0 ? a / b : "Cannot divide by zero";
                break;
        }

        return res.json({
            reply: `Answer = ${ans}`
        });
    }

    if (lowerMessage === "help") {
        return res.json({
            reply: `
I can help with:

• Programming
• Mathematics
• AI
• Science
• History
• Technology

Ask me anything 😊
`
        });
    }

    const nameMatch = userMessage.match(/^my name is (.+)$/i);

if (nameMatch) {
    memory.name = nameMatch[1];
}
try {

    const systemPrompt = `
You are a helpful AI assistant.

Known user information:
Name: ${memory.name || "Unknown"}

Remember this information while answering.
`;

    history.push({
        role: "user",
        parts: [
            {
                text: userMessage
            }
        ]
    });

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
            {
                role: "user",
                parts: [
                    {
                        text: systemPrompt
                    }
                ]
            },
            ...history
        ]
    });

    const botReply = response.text;

    history.push({
        role: "model",
        parts: [
            {
                text: botReply
            }
        ]
    });

    res.json({
        reply: botReply
    });

}
catch (error) {

    console.error(error);

    if (error.status === 429) {
        return res.json({
            reply: "⚠️ Gemini API quota exceeded."
        });
    }

    res.json({
        reply: "❌ Unable to connect to Gemini."
    });

}

});

app.post("/clear", (req, res) => {

    history = [];
    memory = {};

    res.json({
        success: true
    });

});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});