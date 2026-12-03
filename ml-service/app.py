"""
Flask microservice: /health, /predict (Random Forest price regression).
Falls back to training if artifacts are missing (dev only — pre-train in production).
"""
import os
import joblib
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS

from train_model import train, MODEL_PATH, ENC_PATH, default_csv_path

app = Flask(__name__)
CORS(app)

_model = None
_enc = None


def load_artifacts():
    global _model, _enc
    if os.path.isfile(MODEL_PATH) and os.path.isfile(ENC_PATH):
        _model = joblib.load(MODEL_PATH)
        _enc = joblib.load(ENC_PATH)
        return True
    return False


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "model_loaded": _model is not None})


@app.route("/predict", methods=["POST"])
def predict():
    global _model, _enc
    if _model is None or _enc is None:
        # Dev convenience: train once if CSV exists
        if os.environ.get("ALLOW_TRAIN_ON_PREDICT") == "1" and os.path.isfile(default_csv_path()):
            train()
            load_artifacts()
        if _model is None:
            return jsonify({"error": "Model not trained. Run train_model.py first."}), 503

    data = request.get_json(force=True, silent=True) or {}
    ng = str(data.get("neighbourhood_group", "") or "")
    rt = str(data.get("room_type", ""))
    rc = str(data.get("room_category", "separate"))
    max_occ = float(data.get("max_occupancy", 1) or 1)
    is_shared = int(1 if data.get("is_shared") in [True, 1, "true"] else 0)
    amenities_count = float(data.get("amenities_count", 0) or 0)
    reviews = float(data.get("number_of_reviews", 0) or 0)
    avail = float(data.get("availability_365", 0) or 0)
    
    # City-based default coordinates for India
    CITY_DEFAULTS = {
        'mumbai': (19.0760, 72.8777),
        'delhi': (28.6139, 77.2090),
        'bengaluru': (12.9716, 77.5946),
        'bangalore': (12.9716, 77.5946),
        'hyderabad': (17.3850, 78.4867),
        'chennai': (13.0827, 80.2707),
        'kolkata': (22.5726, 88.3639),
        'pune': (18.5204, 73.8567),
        'jaipur': (26.9124, 75.7873),
        'ahmedabad': (23.0225, 72.5714),
        'goa': (15.2993, 74.1240)
    }
    
    city_key = ng.lower().strip()
    default_lat, default_lng = CITY_DEFAULTS.get(city_key, (19.0760, 72.8777))

    lat = float(data.get("latitude", default_lat) or default_lat)
    lng = float(data.get("longitude", default_lng) or default_lng)

    le_ng = _enc["le_ng"]
    le_rt = _enc["le_rt"]
    le_rc = _enc["le_rc"]

    def safe_enc(le, label):
        classes = getattr(le, "classes_", None)
        if classes is None:
            return 0
        known = [c.lower() for c in (classes.tolist() if hasattr(classes, "tolist") else list(classes))]
        if label.lower() in known:
            # Find the original case-sensitive label to transform
            original_label = next(c for c in classes if c.lower() == label.lower())
            return int(le.transform([original_label])[0])
        return 0 # Default to first class for unknown cities

    ng_enc = safe_enc(le_ng, ng)
    rt_enc = safe_enc(le_rt, rt)
    rc_enc = safe_enc(le_rc, rc)

    X = np.array([[ng_enc, rt_enc, rc_enc, max_occ, is_shared, amenities_count, reviews, avail, lat, lng]])
    price = float(max(0, _model.predict(X)[0]))
    return jsonify({"predicted_price": round(price, 2), "model": "random_forest_regressor"})


def create_app():
    load_artifacts()
    return app


if __name__ == "__main__":
    load_artifacts()
    port = int(os.environ.get("PORT", 5050))
    app.run(host="0.0.0.0", port=port, debug=os.environ.get("FLASK_DEBUG") == "1")
