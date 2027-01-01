
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const Prediction = require('./Prediction');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smartHealthcareDB';

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ Connected to MongoDB (smartHealthcareDB)'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err.message));

// Health Check Route
app.get('/', (req, res) => {
    res.json({
        status: "Online",
        service: "Smart Healthcare Disease Prediction API",
        version: "1.0.0"
    });
});

// 1. POST /api/predict - Process Symptoms & Save Prediction to MongoDB
app.post('/api/predict', async (req, res) => {
    try {
        const { patientName, age, gender, symptoms } = req.body;

        if (!patientName || !age || !symptoms || symptoms.length === 0) {
            return res.status(400).json({
                success: false,
                error: "patientName, age, and at least one symptom are required."
            });
        }

        // Baseline symptom-triage logic (ready to connect to Python ML /predict endpoint)
        const symptomSet = symptoms.map(s => s.toLowerCase());
        let predictedDisease = "General Viral Infection";
        let confidenceScore = 82;
        let recommendedSpecialist = "General Physician";

        if (symptomSet.includes("chest pain") || symptomSet.includes("shortness of breath")) {
            predictedDisease = "Cardiovascular / Respiratory Risk";
            confidenceScore = 89;
            recommendedSpecialist = "Cardiologist / Pulmonologist";
        } else if (symptomSet.includes("high fever") && symptomSet.includes("joint pain")) {
            predictedDisease = "Dengue / Vector-Borne Fever";
            confidenceScore = 87;
            recommendedSpecialist = "Internal Medicine Specialist";
        } else if (symptomSet.includes("frequent urination") || symptomSet.includes("excessive thirst")) {
            predictedDisease = "Type 2 Diabetes Risk";
            confidenceScore = 85;
            recommendedSpecialist = "Endocrinologist";
        }

        const savedRecord = await Prediction.create({
            patientName,
            age,
            gender: gender || 'Other',
            symptoms,
            predictedDisease,
            confidenceScore,
            recommendedSpecialist
        });

        return res.status(201).json({
            success: true,
            data: savedRecord
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            error: "Failed to process and save disease prediction."
        });
    }
});

// 2. GET /api/predictions - Fetch Recent Patient Prediction History
app.get('/api/predictions', async (req, res) => {
    try {
        const records = await Prediction.find().sort({ createdAt: -1 }).limit(10);
        return res.status(200).json({
            success: true,
            count: records.length,
            data: records
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: "Failed to retrieve prediction history."
        });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Smart Healthcare Backend running on http://localhost:${PORT}`);
});
