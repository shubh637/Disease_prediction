# Health AI — Disease Prediction System

A React + FastAPI disease prediction web app powered by machine learning. Predict diabetes, heart disease, cardiovascular risk, and 40+ other diseases from symptoms — with appointment booking, test history, and AI health recommendations.

---

## Screenshots

### Home
![Home](project_images/home.png)

### Disease Predictor (Symptom-based)
![Disease Predictor](project_images/disease_predictor.png)

### Diabetes Prediction
![Diabetes Prediction](project_images/diabetes_prediction.png)

### Prediction Result with AI Recommendations
![Disease Result & AI Recommendations](project_images/disease_result_ai_recommendations.png)

### Test History
![Test History](project_images/test_history.png)

### Appointment Booking
![Appointment Booking](project_images/appointment_booking.png)

---

## Features

- **4 ML Models** — Diabetes, Heart Disease, Cardiovascular (Framingham), and Multi-Disease symptom predictor (40+ diseases)
- **AI Health Recommendations** — Curated tips per disease, shown after every prediction
- **Test History** — View, delete individual records, or export all as CSV
- **Appointment Booking** — Book a doctor appointment directly from the prediction result
- **Persistent Auth** — Login sessions survive backend restarts (SQLite-backed tokens)
- **Light UI** — Clean, responsive React frontend built with Tailwind CSS

---

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React (Vite), Tailwind CSS, Lucide  |
| Backend  | FastAPI, Uvicorn                    |
| ML       | scikit-learn (pickle models)        |
| Database | SQLite (auth + history)             |

---

## Running Locally

### Backend
```bash
pip install -r backend_requirements.txt
python -m uvicorn backend:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`.

---

## Why It's a Good Choice

Health care and medical diagnosis are critical areas where technology can make a significant difference. This project demonstrates:

- **Advanced ML techniques** — decision trees, random forests, SVMs, logistic regression
- **Real-world data handling** — preprocessing, feature engineering, imbalanced datasets
- **Full-stack engineering** — REST API, React SPA, SQLite persistence, token auth
- **Practical impact** — early disease detection and doctor appointment booking

---

## Ethical Considerations

This tool is for educational and informational purposes only. Predictions should not replace professional medical advice. Always consult a qualified healthcare provider for diagnosis and treatment.
