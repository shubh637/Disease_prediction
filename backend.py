from datetime import datetime
import pickle
import sqlite3
import secrets
import os
import re
import json
import pandas as pd
import bcrypt
import wikipedia
import httpx

from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from dotenv import load_dotenv
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

load_dotenv()

app = FastAPI(title="Health AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:4173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------- Load models ---------------
BASE = os.path.dirname(__file__)
diabetics_model = pickle.load(open(os.path.join(BASE, "models/diabeticdisease_model.sav"), "rb"))
heart_model = pickle.load(open(os.path.join(BASE, "models/heart_model.sav"), "rb"))
framingham_model = pickle.load(open(os.path.join(BASE, "models/framingham.sav"), "rb"))
any_model = pickle.load(open(os.path.join(BASE, "models/any_model.sav"), "rb"))
doctor_df = pd.read_csv(os.path.join(BASE, "data and predictions/doctors.csv"))

# --------------- DB helpers ---------------
USERS_DB = os.path.join(BASE, "users.db")
HIST_DB = os.path.join(BASE, "your_database.db")

def get_users_conn(): return sqlite3.connect(USERS_DB)
def get_hist_conn(): return sqlite3.connect(HIST_DB)

def init_db():
    with get_users_conn() as conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS users
                        (username TEXT PRIMARY KEY, password_hash TEXT, history TEXT)""")
        conn.execute("""CREATE TABLE IF NOT EXISTS tokens
                        (token TEXT PRIMARY KEY, username TEXT)""")
    with get_hist_conn() as conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS test_history
                        (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT,
                         disease TEXT, timestamp TEXT, result TEXT, symptoms TEXT)""")

init_db()

# --------------- Auth ---------------
def get_current_user(authorization: Optional[str] = Header(None)) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.split(" ", 1)[1]
    with get_users_conn() as conn:
        row = conn.execute("SELECT username FROM tokens WHERE token=?", (token,)).fetchone()
    if not row:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return row[0]

class LoginBody(BaseModel):
    username: str
    password: str

class SignupBody(BaseModel):
    username: str
    password: str

@app.post("/api/auth/login")
def login(body: LoginBody):
    with get_users_conn() as conn:
        row = conn.execute("SELECT password_hash FROM users WHERE username=?", (body.username,)).fetchone()
    if not row or not bcrypt.checkpw(body.password.encode(), row[0].encode()):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    token = secrets.token_hex(16)
    with get_users_conn() as conn:
        conn.execute("INSERT INTO tokens (token, username) VALUES (?,?)", (token, body.username))
    return {"token": token}

@app.post("/api/auth/signup")
def signup(body: SignupBody):
    with get_users_conn() as conn:
        existing = conn.execute("SELECT username FROM users WHERE username=?", (body.username,)).fetchone()
        if existing:
            raise HTTPException(status_code=400, detail="Username already exists. Please choose another.")
        pw_hash = bcrypt.hashpw(body.password.encode(), bcrypt.gensalt()).decode()
        conn.execute("INSERT INTO users (username, password_hash) VALUES (?,?)", (body.username, pw_hash))
    return {"message": "User registered successfully"}

# --------------- Disease predictor ---------------
L1 = ['back_pain','constipation','abdominal_pain','diarrhoea','mild_fever','yellow_urine',
      'yellowing_of_eyes','acute_liver_failure','fluid_overload','swelling_of_stomach',
      'swelled_lymph_nodes','malaise','blurred_and_distorted_vision','phlegm','throat_irritation',
      'redness_of_eyes','sinus_pressure','runny_nose','congestion','chest_pain','weakness_in_limbs',
      'fast_heart_rate','pain_during_bowel_movements','pain_in_anal_region','bloody_stool',
      'irritation_in_anus','neck_pain','dizziness','cramps','bruising','obesity','swollen_legs',
      'swollen_blood_vessels','puffy_face_and_eyes','enlarged_thyroid','brittle_nails',
      'swollen_extremeties','excessive_hunger','extra_marital_contacts','drying_and_tingling_lips',
      'slurred_speech','knee_pain','hip_joint_pain','muscle_weakness','stiff_neck','swelling_joints',
      'movement_stiffness','spinning_movements','loss_of_balance','unsteadiness',
      'weakness_of_one_body_side','loss_of_smell','bladder_discomfort','foul_smell_of urine',
      'continuous_feel_of_urine','passage_of_gases','internal_itching','toxic_look_(typhos)',
      'depression','irritability','muscle_pain','altered_sensorium','red_spots_over_body','belly_pain',
      'abnormal_menstruation','dischromic _patches','watering_from_eyes','increased_appetite','polyuria',
      'family_history','mucoid_sputum','rusty_sputum','lack_of_concentration','visual_disturbances',
      'receiving_blood_transfusion','receiving_unsterile_injections','coma','stomach_bleeding',
      'distention_of_abdomen','history_of_alcohol_consumption','fluid_overload','blood_in_sputum',
      'prominent_veins_on_calf','palpitations','painful_walking','pus_filled_pimples','blackheads',
      'scurring','skin_peeling','silver_like_dusting','small_dents_in_nails','inflammatory_nails',
      'blister','red_sore_around_nose','yellow_crust_ooze']

DISEASES = ['Fungal infection','Allergy','GERD','Chronic cholestasis','Drug Reaction',
            'Peptic ulcer diseae','AIDS','Diabetes','Gastroenteritis','Bronchial Asthma',
            'Hypertension','Migraine','Cervical spondylosis','Paralysis (brain hemorrhage)',
            'Jaundice','Malaria','Chicken pox','Dengue','Typhoid','hepatitis A',
            'Hepatitis B','Hepatitis C','Hepatitis D','Hepatitis E','Alcoholic hepatitis',
            'Tuberculosis','Common Cold','Pneumonia','Dimorphic hemmorhoids(piles)',
            'Heart attack','Varicose veins','Hypothyroidism','Hyperthyroidism','Hypoglycemia',
            'Osteoarthristis','Arthritis','(vertigo) Paroymsal  Positional Vertigo','Acne',
            'Urinary tract infection','Psoriasis','Impetigo']

class DiseaseInput(BaseModel):
    symptoms: List[str]

@app.post("/api/predict/disease")
def predict_disease(body: DiseaseInput, username: str = Depends(get_current_user)):
    l2 = [1 if s in body.symptoms else 0 for s in L1]
    predicted_idx = any_model.predict([l2])[0]
    disease = DISEASES[predicted_idx] if predicted_idx < len(DISEASES) else "Not Found"

    wiki_summary, wiki_url = None, None
    try:
        page = wikipedia.page(disease)
        wiki_summary = page.summary[:600] + "..."
        wiki_url = page.url
    except Exception:
        pass

    symptoms_df = pd.DataFrame({"Symptoms": body.symptoms})
    _save_history(username, disease, "positive", symptoms_df)
    return {"disease": disease, "wiki_summary": wiki_summary, "wiki_url": wiki_url}

# --------------- Diabetes ---------------
class DiabetesInput(BaseModel):
    Pregnancies: float
    Glucose: float
    BloodPressure: float
    SkinThickness: float
    Insulin: float
    BMI: float
    DiabetesPedigreeFunction: float
    Age: float

@app.post("/api/predict/diabetes")
def predict_diabetes(body: DiabetesInput, username: str = Depends(get_current_user)):
    vals = [body.Pregnancies, body.Glucose, body.BloodPressure, body.SkinThickness,
            body.Insulin, body.BMI, body.DiabetesPedigreeFunction, body.Age]
    result = int(diabetics_model.predict([vals])[0])
    df = pd.DataFrame([body.model_dump()])
    _save_history(username, "Diabetes", "Positive" if result == 1 else "Negative", df)
    return {"result": result}

# --------------- Heart Disease ---------------
CP_MAP = {"Typical Angina": 0, "Atypical Angina": 1, "Non-anginal Pain": 2, "Asymptomatic": 3}
RESTECG_MAP = {"Normal": 0, "Abnormality": 1, "Hypertrophy": 2}
SLOPE_MAP = {"Upsloping": 0, "Flat": 1, "Downsloping": 2}
THAL_MAP = {"Normal": 0, "Fixed Defect": 1, "Reversible Defect": 2}

class HeartInput(BaseModel):
    age: int
    sex: str
    cp: str
    trestbps: int
    chol: int
    fbs: str
    restecg: str
    thalach: int
    exang: str
    oldpeak: float
    slope: str
    ca: int
    thal: str

@app.post("/api/predict/heart")
def predict_heart(body: HeartInput, username: str = Depends(get_current_user)):
    vals = [
        body.age,
        1 if body.sex == "Male" else 0,
        CP_MAP[body.cp],
        body.trestbps, body.chol,
        1 if body.fbs == "Yes" else 0,
        RESTECG_MAP[body.restecg],
        body.thalach,
        1 if body.exang == "Yes" else 0,
        body.oldpeak,
        SLOPE_MAP[body.slope],
        body.ca,
        THAL_MAP[body.thal],
    ]
    result = int(heart_model.predict([vals])[0])
    df = pd.DataFrame([body.model_dump()])
    _save_history(username, "Heart Disease", "Positive" if result == 1 else "Negative", df)
    return {"result": result}

# --------------- Cardiovascular (Framingham) ---------------
EDU_MAP = {"Less than High School": 1, "High School Diploma or Equivalent": 2, "College": 3, "Bachelor's Degree or Higher": 4}

class CardioInput(BaseModel):
    gender: str
    age: int
    education: str
    currentSmoker: str
    cigsPerDay: int
    BPMeds: str
    prevalentStroke: str
    prevalentHyp: str
    diabetes: str
    totChol: int
    sysBP: int
    diaBP: int
    BMI: float
    heartRate: int
    Glucose: int

@app.post("/api/predict/cardio")
def predict_cardio(body: CardioInput, username: str = Depends(get_current_user)):
    vals = [
        1 if body.gender == "Male" else 0,
        body.age,
        EDU_MAP[body.education],
        1 if body.currentSmoker == "Yes" else 0,
        body.cigsPerDay,
        1 if body.BPMeds == "Yes" else 0,
        1 if body.prevalentStroke == "Yes" else 0,
        1 if body.prevalentHyp == "Yes" else 0,
        1 if body.diabetes == "Yes" else 0,
        body.totChol, body.sysBP, body.diaBP,
        body.BMI, body.heartRate, body.Glucose,
    ]
    result = int(framingham_model.predict([vals])[0])
    df = pd.DataFrame([body.model_dump()])
    _save_history(username, "Cardio Vascular Disease", "Positive" if result == 1 else "Negative", df)
    return {"result": result}

# --------------- History ---------------
def _save_history(username, disease, result, df):
    symptoms_json = df.to_json(orient="records")
    ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    with get_hist_conn() as conn:
        conn.execute(
            "INSERT INTO test_history (username, disease, timestamp, result, symptoms) VALUES (?,?,?,?,?)",
            (username, disease, ts, result, symptoms_json)
        )

@app.get("/api/history")
def get_history(username: str = Depends(get_current_user)):
    with get_hist_conn() as conn:
        rows = conn.execute(
            "SELECT id, username, disease, timestamp, result, symptoms FROM test_history WHERE username=?",
            (username,)
        ).fetchall()
    return [{"id": r[0], "username": r[1], "disease": r[2], "timestamp": r[3], "result": r[4], "symptoms": r[5]} for r in rows]

@app.delete("/api/history")
def clear_history(username: str = Depends(get_current_user)):
    with get_hist_conn() as conn:
        conn.execute("DELETE FROM test_history WHERE username=?", (username,))
    return {"message": "History cleared"}

@app.delete("/api/history/{item_id}")
def delete_history_item(item_id: int, username: str = Depends(get_current_user)):
    with get_hist_conn() as conn:
        affected = conn.execute(
            "DELETE FROM test_history WHERE id=? AND username=?", (item_id, username)
        ).rowcount
    if affected == 0:
        raise HTTPException(status_code=404, detail="Record not found")
    return {"message": "Deleted"}

# --------------- Appointment ---------------
class AppointmentBody(BaseModel):
    disease: str
    name: str
    contact: str
    email: str
    date: str
    time: str

@app.post("/api/appointment")
def book_appointment(body: AppointmentBody, username: str = Depends(get_current_user)):
    if not re.match(r'^\d{10}$', body.contact):
        raise HTTPException(status_code=400, detail="Invalid contact number")
    if not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', body.email):
        raise HTTPException(status_code=400, detail="Invalid email address")

    doctors = doctor_df[doctor_df['Disease'] == body.disease]
    doctor = doctors.iloc[0].to_dict() if not doctors.empty else {}

    new_row = {
        "Disease": body.disease,
        "Doctor Name": doctor.get("Doctor Name", "N/A"),
        "Patient Name": body.name,
        "Patient Contact": body.contact,
        "Patient Email": body.email,
        "Appointment Date": body.date,
        "Appointment Time": body.time,
    }
    csv_path = os.path.join(BASE, "data and predictions/paitent_appointments.csv")
    try:
        df = pd.read_csv(csv_path)
        df = pd.concat([df, pd.DataFrame([new_row])], ignore_index=True)
    except FileNotFoundError:
        df = pd.DataFrame([new_row])
    df.to_csv(csv_path, index=False)

    # Optional email
    try:
        _send_email(body.email, "Appointment Confirmation",
                    f"Dear {body.name},\n\nYour appointment with Dr. {doctor.get('Doctor Name','N/A')} "
                    f"has been scheduled for {body.date} at {body.time}.\n\nThank you.")
    except Exception:
        pass

    return {"message": "Appointment booked successfully"}

def _send_email(to, subject, message):
    from_email = os.getenv('EMAIL_ADDRESS')
    from_password = os.getenv('EMAIL_PASSWORD')
    if not from_email or not from_password:
        return
    msg = MIMEMultipart()
    msg['From'] = from_email
    msg['To'] = to
    msg['Subject'] = subject
    msg.attach(MIMEText(message, 'plain'))
    with smtplib.SMTP('smtp.gmail.com', 587) as server:
        server.starttls()
        server.login(from_email, from_password)
        server.sendmail(from_email, to, msg.as_string())

# --------------- AI layer (provider-agnostic, mirrors SustainRank pattern) ---------------
# Config read from .env:
#   AI_PROVIDER = openai | openrouter | gemini | anthropic | ollama
#   AI_API_KEY  = your key
#   AI_MODEL    = model id (optional, sensible defaults per provider)
#   AI_BASE_URL = custom base URL (openrouter / ollama / self-hosted)

def _build_prompt(disease: str, positive: bool) -> str:
    status = "AT RISK" if positive else "NOT at risk"
    return (
        f'You are a medical assistant. A patient tested {status} for {disease}.\n'
        f'List exactly 4 specific, actionable recommendations for {disease} — NOT generic advice.\n'
        f'Each tip must mention {disease} by name or reference its specific symptoms/treatment.\n'
        f'Output ONLY a valid JSON array of 4 strings. No explanation, no markdown.\n'
        f'["tip about {disease} here", "tip about {disease} here", "tip about {disease} here", "tip about {disease} here"]'
    )

def _parse_tips(text: str) -> list:
    start, end = text.find("["), text.rfind("]")
    if start == -1:
        return []
    return json.loads(text[start:end+1])

async def _call_openai_compat(base_url: str, api_key: str, model: str, prompt: str) -> str:
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(
            f"{base_url.rstrip('/')}/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json",
                     "HTTP-Referer": "http://localhost:5173", "X-Title": "HealthAI"},
            json={"model": model, "messages": [{"role": "user", "content": prompt}], "temperature": 0.7},
        )
    r.raise_for_status()
    return r.json()["choices"][0]["message"]["content"].strip()

async def _call_gemini(api_key: str, model: str, prompt: str) -> str:
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}",
            json={"contents": [{"parts": [{"text": prompt}]}]},
        )
    r.raise_for_status()
    return r.json()["candidates"][0]["content"]["parts"][0]["text"].strip()

async def _call_anthropic(api_key: str, model: str, prompt: str) -> str:
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(
            "https://api.anthropic.com/v1/messages",
            headers={"x-api-key": api_key, "anthropic-version": "2023-06-01", "Content-Type": "application/json"},
            json={"model": model, "max_tokens": 512, "messages": [{"role": "user", "content": prompt}]},
        )
    r.raise_for_status()
    return r.json()["content"][0]["text"].strip()

class AiRequest(BaseModel):
    disease: str
    positive: bool

@app.post("/api/ai/recommendations")
async def ai_recommendations(body: AiRequest):
    provider = os.getenv("AI_PROVIDER", "").lower()
    api_key  = os.getenv("AI_API_KEY", "")
    model    = os.getenv("AI_MODEL", "")
    base_url = os.getenv("AI_BASE_URL", "")

    if not provider or not api_key:
        raise HTTPException(status_code=503, detail="AI provider not configured")

    prompt = _build_prompt(body.disease, body.positive)

    try:
        if provider == "openai":
            text = await _call_openai_compat(base_url or "https://api.openai.com", api_key, model or "gpt-4o-mini", prompt)

        elif provider == "openrouter":
            text = await _call_openai_compat("https://openrouter.ai/api", api_key, model or "meta-llama/llama-3.1-8b-instruct:free", prompt)

        elif provider == "ollama":
            text = await _call_openai_compat(base_url or "http://localhost:11434", api_key or "ollama", model or "llama3", prompt)

        elif provider == "gemini":
            text = await _call_gemini(api_key, model or "gemini-1.5-flash", prompt)

        elif provider == "anthropic":
            text = await _call_anthropic(api_key, model or "claude-haiku-5-5", prompt)

        else:
            raise HTTPException(status_code=503, detail=f"Unknown AI provider: {provider}")

        return {"tips": _parse_tips(text)}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI error: {str(e)}")