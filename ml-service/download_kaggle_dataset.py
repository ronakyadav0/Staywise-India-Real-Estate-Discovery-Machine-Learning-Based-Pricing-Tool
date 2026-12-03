"""
Download Airbnb price dataset from Kaggle via kagglehub.

Setup:
  pip install -r requirements-kaggle.txt

Auth (one of):
  - Place ~/.kaggle/kaggle.json (from Kaggle Account → API → Create New Token)
  - Or set KAGGLE_USERNAME and KAGGLE_KEY in the environment

Usage:
  python download_kaggle_dataset.py
  # Then point training at a CSV inside the printed folder, e.g.:
  set DATA_CSV=C:\\Users\\...\\kagglehub\\...\\something.csv
  python train_model.py
"""
import os
import sys

try:
    import kagglehub
except ImportError:
    print("Install kagglehub:  pip install -r requirements-kaggle.txt", file=sys.stderr)
    sys.exit(1)

DATASET = os.environ.get("KAGGLE_DATASET", "rupindersinghrana/airbnb-price-dataset")


def main():
    path = kagglehub.dataset_download(DATASET)
    print("Path to dataset files:", path)

    # Help pick a CSV for DATA_CSV / server seeding
    csvs = []
    for root, _, files in os.walk(path):
        for f in files:
            if f.lower().endswith(".csv"):
                csvs.append(os.path.join(root, f))
    if csvs:
        print("\nCSV files found (use one as DATA_CSV for train_model.py):")
        for p in sorted(csvs):
            print(" ", p)
    else:
        print("\nNo .csv files found under that path — check dataset layout on Kaggle.")


if __name__ == "__main__":
    main()
