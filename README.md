# Penguin Atlas

**Small birds. Big patterns.** An interactive data story about three Antarctic penguin species, built with a reproducible classification baseline.

![Penguin Atlas dashboard preview](preview.png)

## What is inside?

- Explore 344 observations by island and species, with an interactive flipper-length vs body-mass scatterplot.
- See the Pearson correlation, missing-pair count and composition update with each filter.
- Compare a nearest-centroid classifier with a majority-class baseline and inspect a confusion matrix.
- Rebuild the data and model results with Python's standard library; no package installation is needed.

## Run locally

Open `index.html` in a modern browser. The committed `data.js` makes the dashboard work offline. To regenerate it from the CSV and run the checks:

```sh
python3 analyze.py
python3 -m unittest -v
```

## Method

The CSV contains 344 observations. Two lack one or more of the four numerical measurements and are excluded from the classifier, leaving 342 complete cases. The dashboard's scatterplot excludes only rows missing either plotted measurement; its summaries explicitly label their denominators.

The classifier uses bill length, bill depth, flipper length and body mass. A seeded, per-species 80/20 split gives 273 training and 69 test observations. Means, standard deviations and class centroids are calculated **only on the training set**. Each test point is assigned to the nearest centroid in standardized feature space. A majority-class baseline predicts the most common training species.

| One held-out split, seed 42 | Result |
| --- | ---: |
| Nearest-centroid accuracy | 64/69 · 92.8% |
| Majority baseline accuracy | 30/69 · 43.5% |

The confusion matrix and figures are generated from the code, not hard-coded into the dashboard. Tests check the source row counts, repeatability and disjointness of the split, and accounting of test predictions.

## Limitations & next steps

This is a small observational dataset and one split, not evidence that the model will generalize to new populations. Island, sex and species can confound aggregate correlations; association is not causation. Missing values are not imputed. This is an educational baseline, not a field-identification tool.

Useful extensions: compare cross-validated models, evaluate per-class precision/recall, study sensitivity to the split, and examine how relationships change within species.

## Data and attribution

The [Palmer Penguins dataset](https://allisonhorst.github.io/palmerpenguins/) is by Allison Horst, Alison Hill and Kristen Gorman (2020), with data collected by the Palmer Station Long Term Ecological Research Program. This project uses the `penguins.csv` snapshot from [seaborn-data](https://github.com/mwaskom/seaborn-data/blob/master/penguins.csv). Consult the original source for the data dictionary and citation.

## Project structure

- `data/penguins.csv` — source snapshot
- `analyze.py` — cleaning, deterministic split, model and dashboard export
- `test_analysis.py` — reproducibility and accounting checks
- `index.html`, `style.css`, `app.js`, `data.js` — offline dashboard

This prototype was created with AI assistance. Review, understand and extend it before describing it as your own work.
