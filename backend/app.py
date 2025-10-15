import os
import uuid
import traceback
from datetime import datetime, timedelta

import numpy as np
from flask import Flask, request, jsonify , redirect
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
from functools import wraps
from tensorflow.keras.preprocessing import image
from tensorflow.keras.applications import ResNet50
from tensorflow.keras.layers import GlobalAveragePooling2D, Dropout, Dense
from tensorflow.keras.models import Model, load_model
import whisper
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

# Import your recipe generation
from model.Recipe import generation_function
 
# ================================
# Flask Setup
# ================================
app = Flask(__name__)
CORS(app)

app.config["SQLALCHEMY_DATABASE_URI"] = "mysql://root:@localhost/nutritracker"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["SECRET_KEY"] = "supersecretkey"  # change in production

db = SQLAlchemy(app)

# at the top
global dashboard_data


# Create tables if not present (dev convenience)
with app.app_context():
    db.create_all()

# ================================
# User Table (Auth)
# ================================
class User_info(db.Model):
    srno = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    ref_source = db.Column(db.String(100), nullable=True)
    using_reason = db.Column(db.String(255), nullable=True)
    health_issues = db.Column(db.String(255), nullable=True)
    gender = db.Column(db.String(50), nullable=True)


# -------------------------------
# Auth Utils
# -------------------------------
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if "Authorization" in request.headers:
            token = request.headers["Authorization"].replace("Bearer ", "")
        if not token:
            return jsonify({"reply": "Missing token"}), 401
        try:
            data = jwt.decode(token, app.config["SECRET_KEY"], algorithms=["HS256"])
            username = data.get("user")
            if not username:
                return jsonify({"reply": "Invalid token payload"}), 401
            current_user = User_info.query.filter_by(name=username).first()
            if not current_user:
                return jsonify({"reply": "User not found"}), 401
        except jwt.ExpiredSignatureError:
            return jsonify({"reply": "Token has expired"}), 401
        except jwt.InvalidTokenError as e:
            return jsonify({"reply": "Token invalid", "error": str(e)}), 401
        return f(current_user, *args, **kwargs)
    return decorated



# ================================
# Auth Routes
# ================================
@app.route("/register", methods=["POST"])
def register():
    data = request.json or {}
    name = data.get("name")
    password = data.get("password")
    ref_source = data.get("refer")
    using_reason = data.get("reason")
    health_issues = data.get("health")
    gender = data.get("gender")

    # quick debug (can be removed)
    print("[register] incoming:", {"name": name, "refer": ref_source, "reason": using_reason , "gender": gender , "health": health_issues})

    if not name or not password:
        return jsonify({"error": "Username and password required"}), 400

    if User_info.query.filter_by(name=name).first():
        return jsonify({"error": "User already exists"}), 400

    hashed_pw = generate_password_hash(password, method="pbkdf2:sha256", salt_length=8)
    new_user = User_info(
        name=name,
        password=hashed_pw,
        ref_source=ref_source,
        using_reason=using_reason,
        health_issues=health_issues,
        gender=gender,
    )
    db.session.add(new_user)
    db.session.commit()

    return jsonify({"message": "User registered successfully"}), 201


@app.route("/login", methods=["POST"])
def login():
    data = request.json or {}
    name = data.get("name")
    password = data.get("password")

    if not name or not password:
        return jsonify({"error": "Username and password required"}), 400

    user = User_info.query.filter_by(name=name).first()
    if not user or not check_password_hash(user.password, password):
        return jsonify({"error": "Invalid credentials"}), 401

    token = jwt.encode(
        {"user": user.name, "exp": datetime.utcnow() + timedelta(hours=2)},
        app.config["SECRET_KEY"],
        algorithm="HS256",
    )

    return jsonify({"token": token, "message": "Login successful"}), 200



# ================================
# Food Classifier Setup
# ================================
MODEL_PATH = "model/food_classifier_model.h5"
IMG_SIZE = (224, 224)

CLASS_NAMES = [
    "adhirasam","aloo_gobi","aloo_matar","aloo_methi","aloo_shimla_mirch","aloo_tikki",
    "anarsa","ariselu","bandar_laddu","basundi","bhatura","bhindi_masala","biryani",
    "boondi","butter_chicken","chak_hao_kheer","cham_cham","chana_masala","chapati",
    "chhena_kheeri","chicken_razala","chicken_tikka","chicken_tikka_masala","chikki",
    "daal_baati_churma","daal_puri","dal_makhani","dal_tadka","dharwad_pedha","doodhpak",
    "double_ka_meetha","dum_aloo","gajar_ka_halwa","gavvalu","ghevar","gulab_jamun",
    "imarti","jalebi","kachori","kadai_paneer","kadhi_pakoda","kajjikaya","kakinada_khaja",
    "kalakand","karela_bharta","kofta","kuzhi_paniyaram","lassi","ledikeni","litti_chokha",
    "lyangcha","maach_jhol","makki_di_roti_sarson_da_saag","malapua","misi_roti","misti_doi",
    "modak","mysore_pak","naan","navrattan_korma","palak_paneer","paneer_butter_masala",
    "phirni","pithe","poha","poornalu","pootharekulu","qubani_ka_meetha","rabri","ras_malai",
    "rasgulla","sandesh","shankarpali","sheer_korma","sheera","shrikhand","sohan_halwa",
    "sohan_papdi","sutar_feni","unni_appam"
]
NUM_CLASSES = len(CLASS_NAMES)

CALORIE_MAP = {
    "biryani": 600,
    "butter_chicken": 500,
    "paneer_butter_masala": 450,
    "dal_tadka": 350,
    "poha": 250,
    "gulab_jamun": 300,
    "chapati": 200,
    "chana_masala": 400,
    "jalebi": 350,
    "lassi": 250
}
DEFAULT_CALORIES = 400


def build_model(num_classes=NUM_CLASSES, input_shape=(224,224,3)):
    base = ResNet50(weights="imagenet", include_top=False, input_shape=input_shape)
    x = base.output
    x = GlobalAveragePooling2D()(x)
    x = Dropout(0.5)(x)
    out = Dense(num_classes, activation="softmax")(x)
    return Model(inputs=base.input, outputs=out)


def load_trained_model(path):
    if not os.path.exists(path):
        raise FileNotFoundError(f"Model not found: {path}")

    # Try load whole model first (preferred)
    try:
        print("[model] Trying load_model()")
        m = load_model(path, compile=False)
        print("[model] load_model successful")
        return m
    except Exception as e:
        print("[model] load_model failed:", repr(e))
        # Fallback: reconstruct architecture with known NUM_CLASSES
        try:
            print("[model] Reconstructing model with NUM_CLASSES =", NUM_CLASSES)
            reconstructed = build_model(num_classes=NUM_CLASSES, input_shape=(IMG_SIZE[0], IMG_SIZE[1], 3))
            reconstructed.load_weights(path)
            print("[model] Weights loaded into reconstructed model")
            return reconstructed
        except Exception as e2:
            print("[model] Reconstructed load failed:", repr(e2))
            traceback.print_exc()
            raise RuntimeError(
                "Failed to load model. Ensure the .h5 matches the architecture/num-classes or save weights separately."
            )


# load model
try:
    model = load_trained_model(MODEL_PATH)
    try:
        model.compile()
    except Exception:
        pass
except Exception as e:
    print("[fatal] model load failed - server will not start properly:", e)
    raise


# ================================
# Dashboard Data
# ================================
DAILY_TARGET_KCAL = 2000
dashboard_data = {
    "user": None,
    "activity": {"kcal": 0, "log": []},
    "calendar": [],
    "caloriesBudget": {"kcal": DAILY_TARGET_KCAL, "progress": 0},
    "dailyRecap": [
        {"name": "Carbohydrate", "grams": 54, "percent": 25},
        {"name": "Protein", "grams": 16.2, "percent": 25},
        {"name": "Fats", "grams": 11.2, "percent": 25}
    ],
    "meals": [],
    "water": {"percent": 80},
    "completedDays": []
}


def update_dashboard():
    global dashboard_data  # ✅ ensure we're updating the global object

    # ensure meals & completedDays exist and are lists
    if not isinstance(dashboard_data.get("meals"), list):
        dashboard_data["meals"] = []
    if not isinstance(dashboard_data.get("completedDays"), list):
        dashboard_data["completedDays"] = []

    # sum safely using get with fallback
    total_kcal = sum(int(meal.get("kcal", 0)) for meal in dashboard_data["meals"])
    dashboard_data["activity"]["kcal"] = total_kcal
    dashboard_data["caloriesBudget"]["progress"] = min(int((total_kcal / DAILY_TARGET_KCAL) * 100), 100) if DAILY_TARGET_KCAL else 0

    # Update activity log
    dashboard_data["activity"]["log"] = [
        {"hour": "6AM", "kcal": total_kcal // 4},
        {"hour": "12PM", "kcal": total_kcal // 2},
        {"hour": "6PM", "kcal": total_kcal}
    ]

    # Update completed days if calorie goal is reached
    today = datetime.now().strftime("%Y-%m-%d")
    if total_kcal >= DAILY_TARGET_KCAL and today not in dashboard_data["completedDays"]:
        dashboard_data["completedDays"].append(today)


# ================================
# Protected Routes
# ================================
@app.route("/predict", methods=["POST"])
@token_required
def predict(current_user):
    data = request.get_json() or {}
    items = data.get("ingredients", [])
    recipes = generation_function(items)
    return jsonify({"message": "Recipes generated successfully", "recipes": recipes})


import random

@app.route("/save_recipe", methods=["POST"])
@token_required
def save_recipe(current_user):
    global dashboard_data
    data = request.get_json()

    # Add random dummy kcal (between 100–500 for example)
    dummy_kcal = random.randint(100, 500)

    meal = {
        "name": data.get("name", "Meal"),
        "title": data.get("title", "Unknown Dish"),
        "kcal": dummy_kcal,
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }
    dashboard_data["meals"].append(meal)

    # Recalculate totals
    update_dashboard()

    return jsonify({
        "message": "Meal added successfully with dummy calories!",
        "meal": meal,
        "dashboard": dashboard_data
    })



@app.route("/classify_food", methods=["POST"])
@token_required
def classify_food(current_user):
    file = request.files.get("image")
    if not file:
        return jsonify({"error": "No image uploaded"}), 400

    tmp_name = f"tmp_{uuid.uuid4().hex}.jpg"
    tmp_path = os.path.join(".", tmp_name)
    file.save(tmp_path)

    try:
        img = image.load_img(tmp_path, target_size=IMG_SIZE)
        x = image.img_to_array(img).astype("float32") / 255.0
        x = np.expand_dims(x, axis=0)

        preds = model.predict(x)
        idx = int(np.argmax(preds[0]))
        dish = CLASS_NAMES[idx] if 0 <= idx < len(CLASS_NAMES) else "unknown"
        kcal = int(CALORIE_MAP.get(dish, DEFAULT_CALORIES))

        dashboard_data["user"] = current_user.name
        dashboard_data["meals"].append({
            "name": "Meal",
            "title": dish,
            "kcal": kcal,
            "timestamp": datetime.now().isoformat()
        })
        update_dashboard()

        return jsonify({
            "message": f"You ate {dish}. Calories logged.",
            "dish": dish,
            "kcal": kcal,
            "dashboard": dashboard_data
        })
    except Exception as e:
        print("[classify_food] error:", repr(e))
        traceback.print_exc()
        return jsonify({"error": "Prediction failed", "details": str(e)}), 500
    finally:
        try:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)
        except Exception:
            pass

@app.route("/dashboard", methods=["GET"])
@token_required
def get_dashboard(current_user):
    global dashboard_data
    # Always sync user name
    dashboard_data["user"] = current_user.name
    # Recalculate before returning
    update_dashboard()
    return jsonify(dashboard_data)




@app.route("/profile", methods=["GET"])
@token_required
def get_profile(current_user):
    user = User_info.query.filter_by(name=current_user).first()
    if not user:
        return jsonify({"error": "User not found"}), 404

    return jsonify({
        "name": user.name,
        "email": getattr(user, "email", ""),  # add email field in DB
        "phone": getattr(user, "phone", ""),
        "age": getattr(user, "age", ""),
        "healthIssue": user.health_issues or "None"
    })


# Update current user info
@app.route("/profile", methods=["PUT"])
@token_required
def update_profile(current_user):
    data = request.get_json() or {}
    user = User_info.query.filter_by(name=current_user).first()
    if not user:
        return jsonify({"error": "User not found"}), 404

    user.name = data.get("name", user.name)
    user.email = data.get("email", getattr(user, "email", ""))
    user.phone = data.get("phone", getattr(user, "phone", ""))
    user.age = data.get("age", getattr(user, "age", ""))
    user.health_issues = data.get("healthIssue", user.health_issues)
    db.session.commit()
    
    return jsonify({"message": "Profile updated successfully"})


@app.route("/logout", methods=["POST"])
def logout():
    return jsonify({"message": "User logged out"}), 200


# ================================
# Load GPT-Neo model (Text Generation)
print("[voice] Loading GPT-Neo model...")
gpt_model_name = "facebook/opt-1.3b"
tokenizer = AutoTokenizer.from_pretrained(gpt_model_name)
gpt_model = AutoModelForCausalLM.from_pretrained(
    gpt_model_name, 
    torch_dtype=torch.float16 if torch.cuda.is_available() else torch.float32
)
device = "cuda" if torch.cuda.is_available() else "cpu"
gpt_model.to(device)

# ================================
# AI Chatbot Route
# ================================
@app.route("/api/chat", methods=["POST"])
@token_required
def chat(current_user):
    try:
        data = request.get_json()
        print("📩 Incoming request JSON:", data)

        user_text = (data.get("message") or "").strip()
        if not user_text:
            return jsonify({"reply": "Please type something."}), 400

        print("👤 User:", current_user.name)
        print("💊 Health issue:", current_user.health_issues)

        health_issue = current_user.health_issues or "no specific health issue"

        # Prompt
        prompt = (
            f"You are a helpful nutrition assistant.\n"
            f"The user has {health_issue}.\n"
            f"User: {user_text}\n"
            f"Assistant:"
        )
        print("📝 Prompt:", prompt)

        # Tokenize
        inputs = tokenizer(prompt, return_tensors="pt").to(device)
        input_len = inputs["input_ids"].shape[1]

        # Generate
        outputs = gpt_model.generate(
            **inputs,
            max_length=input_len + 60,
            temperature=0.7,
            top_p=0.9,
            do_sample=True
        )

        ai_reply = tokenizer.decode(outputs[0][input_len:], skip_special_tokens=True).strip()

        if not ai_reply:
            ai_reply = "I couldn’t generate advice. Please try again."

        print("🤖 AI Reply:", ai_reply)

        return jsonify({"reply": ai_reply})

    except Exception as e:
        print("❌ Chatbot error:", str(e))
        traceback.print_exc()
        return jsonify({"reply": "Sorry, something went wrong.", "error": str(e)}), 500




# ================================
# Run
# ================================
if __name__ == "__main__":
    print("[app] Starting Flask server on port 5000")
    app.run(debug=True, port=5000)
