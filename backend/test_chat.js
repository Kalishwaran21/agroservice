const axios = require('axios');

async function testChat() {
    console.log("Testing Chat API...");
    try {
        const response = await axios.post('http://localhost:5000/api/ai/chat', {
            message: "hi tell me about agriculture"
        });
        console.log("Success! Response:");
        console.log(response.data);
    } catch (error) {
        console.error("Error connecting to API:");
        if (error.response) {
            console.error("Status:", error.response.status);
            console.error("Data:", error.response.data);
        } else if (error.request) {
            console.error("No response received. Request:", error.request);
        } else {
            console.error("Error setting up request:", error.message);
        }
        console.error("Full error:", error);
    }
}

testChat();
