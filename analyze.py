"""Rebuild the dashboard data and evaluate a small, transparent classifier."""
import csv
import json
import random
import statistics
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FEATURES = ("bill_length_mm", "bill_depth_mm", "flipper_length_mm", "body_mass_g")
SEED = 42

def load_rows(path=ROOT / "data" / "penguins.csv"):
    with path.open(newline="", encoding="utf-8") as source:
        rows = list(csv.DictReader(source))
    for row in rows:
        for key in FEATURES:
            row[key] = float(row[key]) if row[key].strip() else None
    return rows

def split_by_species(rows, seed=SEED):
    groups = defaultdict(list)
    for row in rows:
        groups[row["species"]].append(row)
    rng = random.Random(seed)
    train, test = [], []
    for species in sorted(groups):
        group = groups[species][:]
        rng.shuffle(group)
        count = max(1, round(len(group) * 0.2))
        test.extend(group[:count])
        train.extend(group[count:])
    return train, test

def evaluate(rows):
    complete = [r for r in rows if all(r[k] is not None for k in FEATURES)]
    train, test = split_by_species(complete)
    means = [statistics.mean(r[k] for r in train) for k in FEATURES]
    scales = [statistics.pstdev(r[k] for r in train) or 1 for k in FEATURES]
    def vector(row):
        return [(row[k] - m) / s for k, m, s in zip(FEATURES, means, scales)]
    labels = sorted({r["species"] for r in train})
    centroids = {}
    for label in labels:
        vectors = [vector(r) for r in train if r["species"] == label]
        centroids[label] = [statistics.mean(col) for col in zip(*vectors)]
    majority = Counter(r["species"] for r in train).most_common(1)[0][0]
    matrix = {a: {b: 0 for b in labels} for a in labels}
    for row in test:
        point = vector(row)
        prediction = min(labels, key=lambda label: sum((x-y)**2 for x, y in zip(point, centroids[label])))
        matrix[row["species"]][prediction] += 1
    return {"raw": len(rows), "complete": len(complete), "excluded": len(rows)-len(complete),
            "train": len(train), "test": len(test), "labels": labels, "matrix": matrix,
            "accuracy": sum(matrix[x][x] for x in labels) / len(test),
            "baseline": sum(r["species"] == majority for r in test) / len(test),
            "majority": majority, "seed": SEED}

def main():
    rows = load_rows()
    result = evaluate(rows)
    payload = {"rows": rows, "model": result}
    (ROOT / "data.js").write_text("window.PENGUIN_DATA = " + json.dumps(payload, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(json.dumps(result, indent=2))

if __name__ == "__main__":
    main()
