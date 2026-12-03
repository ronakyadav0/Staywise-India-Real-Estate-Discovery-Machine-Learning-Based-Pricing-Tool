"""
Train RandomForest price regressor on Airbnb CSV.
Supports:
  - NYC Open Data style (price, neighbourhood_group, availability_365, …)
  - Kaggle `rupindersinghrana/airbnb-price-dataset` (log_price, city/neighbourhood, …)
Outputs model + label encoders to `artifacts/` for Flask to load.
"""
import os
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.preprocessing import LabelEncoder

ARTIFACT_DIR = os.path.join(os.path.dirname(__file__), "artifacts")
MODEL_PATH = os.path.join(ARTIFACT_DIR, "model.joblib")
ENC_PATH = os.path.join(ARTIFACT_DIR, "encoders.joblib")


def default_csv_path():
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    india = os.path.join(root, "server", "data", "india_accommodations_ml.csv")
    nyc = os.path.join(root, "AirBnB-_New-York_EDA_Data_Vis", "AirBnB New York dataset.csv")
    if os.path.isfile(india):
        return india
    return nyc


def prepare_training_frame(df: pd.DataFrame) -> pd.DataFrame:
    """Normalize column names so one training pipeline fits multiple public datasets."""
    df = df.copy()
    if "price" not in df.columns and "log_price" in df.columns:
        # Kaggle Airbnb_Data.csv uses log-scale target
        df["price"] = np.exp(pd.to_numeric(df["log_price"], errors="coerce"))
    if "room_type" not in df.columns:
        raise ValueError("CSV must include a room_type column")

    df = df.dropna(subset=["price", "room_type"])

    if "neighbourhood_group" in df.columns:
        ng = df["neighbourhood_group"]
    elif "city" in df.columns:
        ng = df["city"]
    elif "neighbourhood" in df.columns:
        ng = df["neighbourhood"]
    else:
        ng = pd.Series([""] * len(df))
    df["neighbourhood_group"] = ng.fillna("").astype(str)

    df["number_of_reviews"] = pd.to_numeric(df.get("number_of_reviews", 0), errors="coerce").fillna(0)
    if "availability_365" in df.columns:
        df["availability_365"] = pd.to_numeric(df["availability_365"], errors="coerce").fillna(0)
    else:
        # Kaggle snapshot has no calendar; neutral feature
        df["availability_365"] = 0.0
    
    # New features
    df["room_category"] = df.get("room_category", "separate").fillna("separate").astype(str)
    df["max_occupancy"] = pd.to_numeric(df.get("max_occupancy", 1), errors="coerce").fillna(1)
    df["is_shared"] = df.get("is_shared", 0).fillna(0).astype(int)
    df["amenities_count"] = pd.to_numeric(df.get("amenities_count", 0), errors="coerce").fillna(0)

    df["latitude"] = pd.to_numeric(df.get("latitude", 0), errors="coerce").fillna(19.076)
    df["longitude"] = pd.to_numeric(df.get("longitude", 0), errors="coerce").fillna(72.8777)
    return df


def train():
    csv_path = os.environ.get("DATA_CSV", default_csv_path())
    if not os.path.isfile(csv_path):
        raise FileNotFoundError(f"Dataset not found: {csv_path}")

    df = pd.read_csv(csv_path)
    df = prepare_training_frame(df)

    le_ng = LabelEncoder()
    le_rt = LabelEncoder()
    le_rc = LabelEncoder()
    df["ng_enc"] = le_ng.fit_transform(df["neighbourhood_group"].astype(str))
    df["rt_enc"] = le_rt.fit_transform(df["room_type"].astype(str))
    df["rc_enc"] = le_rc.fit_transform(df["room_category"].astype(str))

    features = [
        "ng_enc", "rt_enc", "rc_enc", "max_occupancy", "is_shared", 
        "amenities_count", "number_of_reviews", "availability_365", "latitude", "longitude"
    ]
    X = df[features]
    y = df["price"].astype(float)

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    model = RandomForestRegressor(
        n_estimators=150,
        max_depth=25,
        min_samples_leaf=1,
        random_state=42,
        n_jobs=-1,
    )
    model.fit(X_train, y_train)
    pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, pred)
    r2 = r2_score(y_test, pred)
    print(f"Validation MAE: {mae:.2f}, R2: {r2:.3f}")

    os.makedirs(ARTIFACT_DIR, exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    joblib.dump({"le_ng": le_ng, "le_rt": le_rt, "le_rc": le_rc, "features": features}, ENC_PATH)
    print(f"Saved model to {MODEL_PATH}")


if __name__ == "__main__":
    train()
