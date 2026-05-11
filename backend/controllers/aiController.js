const OpenAI = require('openai');

const chatWithAI = async (req, res) => {
    const { message, image } = req.body;
    console.log("Chat Request Received:", { message: message, hasImage: !!image });

    if (!process.env.AI_API_KEY) {
        console.error("AI_API_KEY is missing in .env");
        return res.status(500).json({ error: "Server configuration error: API Key missing." });
    }

    try {
        const openai = new OpenAI({
            apiKey: process.env.AI_API_KEY,
            baseURL: "https://api.sambanova.ai/v1",
        });

        const messages = [
            { role: "system", content: "You are AgroBot, an intelligent assistant for the Agro-services platform. You help farmers, buyers, and sellers with agricultural advice, crop information, market trends, and navigating the platform. Be concise, helpful, and friendly." }
        ];

        if (image) {
            messages.push({
                role: "user",
                content: [
                    { type: "text", text: message || "Analyze this image." },
                    { type: "image_url", image_url: { url: image } }
                ]
            });
        } else {
            messages.push({ role: "user", content: message });
        }

        const completion = await openai.chat.completions.create({
            model: "Llama-4-Maverick-17B-128E-Instruct",
            messages: messages,
        });

        res.json({ reply: completion.choices[0].message.content });

    } catch (error) {
        console.error("SambaNova API Error:", error);
        res.status(500).json({ error: error.message || "Failed to process your request." });
    }
};

module.exports = { chatWithAI };
