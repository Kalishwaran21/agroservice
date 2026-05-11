const axios = require('axios');

/**
 * Sends an SMS through the Android SMS Gateway App.
 * Assumes you have set SMS_GATEWAY_URL and SMS_GATEWAY_API_KEY in your .env file.
 */
const sendJioSMS = async (options) => {
    try {
        // You will get this URL and Key from the Android app you install
        const url = process.env.SMS_GATEWAY_URL; 
        const apiKey = process.env.SMS_GATEWAY_API_KEY;

        if (!url) {
            console.warn("SMS Gateway URL not configured in .env. Skipping SMS.");
            return;
        }

        // Most SMS gateway apps expect a payload with phone numbers and the message
        // Example payload (varies slightly depending on the exact app you download):
        const payload = {
            to: options.phone,
            message: options.message
        };

        const response = await axios.post(url, payload, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('Jio SMS triggered successfully:', response.data);
    } catch (error) {
        console.error('Failed to trigger Jio SMS:', error.message);
    }
};

module.exports = sendJioSMS;
