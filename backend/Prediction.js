const mongoose = require('mongoose');

const PredictionSchema = new mongoose.Schema({
    patientName: {
        type: String,
        required: true,
        trim: true
    },
    age: {
        type: Number,
        required: true,
        min: 0,
        max: 120
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other'],
        default: 'Other'
    },
    symptoms: {
        type: [String],
        required: true
    },
    predictedDisease: {
        type: String,
        required: true
    },
    confidenceScore: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },
    recommendedSpecialist: {
        type: String,
        default: 'General Physician'
    }
}, { timestamps: true });

module.exports = mongoose.model('Prediction', PredictionSchema);
