const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Scheme = require('./models/Scheme');

dotenv.config();

const schemes = [
    {
        title: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
        description: "Central Sector scheme with 100% funding from Government of India. Income support of ₹6,000 per year in three equal installments to all land holding farmer families.",
        eligibility: "All Land Holding Farmer Families",
        applicationLink: "https://pmkisan.gov.in/",
        tags: ["Income Support", "Central Gov", "Cash Transfer"]
    },
    {
        title: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
        description: "Crop insurance scheme that integrates multiple stakeholders on a single platform. Provides insurance coverage and financial support to farmers in the event of failure of any of the notified crop as a result of natural calamities, pests & diseases.",
        eligibility: "Farmers with crop insurance demand",
        applicationLink: "https://pmfby.gov.in/",
        tags: ["Insurance", "Crop Failure", "Protection"]
    },
    {
        title: "Kisan Credit Card (KCC)",
        description: "Provides adequate and timely credit support from the banking system so that farmers can meet their short term needs for cultivation of crops, post-harvest expenses, etc.",
        eligibility: "All Farmers, Share Croppers, Tenant Farmers",
        applicationLink: "https://sbi.co.in/web/agri-rural/agriculture-banking/crop-loan/kisan-credit-card",
        tags: ["Credit", "Loan", "Financial Aid"]
    },
    {
        title: "Soil Health Card Scheme",
        description: "Government is issuing Soil Health Cards to farmers which will carry crop-wise recommendations of nutrients and fertilizers required for the individual farms to help farmers to improve productivity through judicious use of inputs.",
        eligibility: "All Farmers",
        applicationLink: "https://soilhealth.dac.gov.in/",
        tags: ["Soil Health", "Productivity", "Central Gov"]
    },
    {
        title: "eNAM (National Agriculture Market)",
        description: "Pan-India electronic trading portal which networks the existing APMC mandis to create a unified national market for agricultural commodities.",
        eligibility: "Farmers wishing to sell produce online",
        applicationLink: "https://enam.gov.in/web/",
        tags: ["Marketing", "Trading", "Online Mandi"]
    }
];

const seedSchemes = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        await Scheme.deleteMany(); // Clear existing schemes
        console.log('Cleared existing schemes');

        await Scheme.insertMany(schemes);
        console.log('Added schemes data');

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedSchemes();
