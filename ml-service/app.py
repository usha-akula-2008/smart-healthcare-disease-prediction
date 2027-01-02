from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from sklearn.ensemble import RandomForestClassifier, VotingClassifier
from sklearn.tree import DecisionTreeClassifier

app = Flask(__name__)
CORS(app)

# Feature list of tracked symptoms
SYMPTOM_FEATURES = [
    "fever", "cough", "fatigue", "headache", "chest_pain",
    "shortness_of_breath", "joint_pain", "nausea", "frequent_urination", "excessive_thirst"
]

# Baseline training samples (ready to replace with full Kaggle CSV dataset)
X_train = np.array([,  # Viral Fever / Flu,  # Viral Fever / Flu,  # Respiratory / Cardiovascular Risk,  # Respiratory / Cardiovascular Risk,  # Dengue / Vector-Borne Infection,  # Dengue / Vector-Borne Infection,  # Type 2 Diabetes Risk,  # Type 2 Diabetes Risk
])

y_train = np.array([
    "Viral Fever / Influenza",
    "Viral Fever / Influenza",
    "Cardiovascular / Respiratory Risk",
    "Cardiovascular / Respiratory Risk",
    "Dengue / Vector-Borne Fever",
    "Dengue / Vector-Borne Fever",
    "Type 2 Diabetes Risk",
    "Type 2 Diabetes Risk"
])

SPECIALIST_MAP = {
    "Viral Fever / Influenza": "General Physician",
    "Cardiovascular / Respiratory Risk": "Cardiologist / Pulmonologist",
    "Dengue / Vector-Borne Fever": "Internal Medicine Specialist",
    "Type 2 Diabetes Risk": "Endocrinologist"
}

# Build Ensemble Voting Classifier (Random Forest + Decision Tree)
rf_model = RandomForestClassifier(n_estimators=50, random_state=42)
dt_model = DecisionTreeClassifier(random_state=42)

ensemble_model = VotingClassifier(
    estimators=[('rf', rf_model), ('dt', dt_model)],
    voting='soft'
)
ensemble_model.fit(X_train, y_train)

@app.route('/', methods=['GET'])
def health_check():
    return jsonify({
        "status": "Online",
        "service": "Ensemble Disease Prediction ML Microservice",
        "model": "Soft Voting Ensemble (Random Forest + Decision Tree)"
    })

@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()
    if not data or 'symptoms' not in data:
        return jsonify({"success": False, "error": "Provide a list of symptoms."}), 400

    # Normalize incoming symptom strings
    input_symptoms = [s.lower().strip().replace(" ", "_") for s in data['symptoms']]
    feature_vector = np.array([[1 if feat in input_symptoms else 0 for feat in SYMPTOM_FEATURES]])

    prediction = ensemble_model.predict(feature_vector)[0]
    probabilities = ensemble_model.predict_proba(feature_vector)[0]
    confidence = round(float(np.max(probabilities)) * 100, 1)

    return jsonify({
        "success": True,
        "predictedDisease": prediction,
        "confidenceScore": confidence,
        "recommendedSpecialist": SPECIALIST_MAP.get(prediction, "General Physician")
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
