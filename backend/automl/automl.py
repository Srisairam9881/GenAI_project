# automl.py
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.metrics import accuracy_score, r2_score, silhouette_score

from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor, GradientBoostingClassifier, GradientBoostingRegressor
from sklearn.svm import SVC, SVR
from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor
from sklearn.naive_bayes import GaussianNB

from sklearn.cluster import KMeans
from sklearn.decomposition import PCA



def detect_problem_type(df, target):
    if not target or target not in df.columns:
        return "unsupervised"
    if df[target].dtype == "object" or df[target].nunique() <= 20:
        return "classification"
    return "regression"


def auto_detect_target(df):
    # Exclude constant columns
    candidates = [c for c in df.columns if df[c].nunique() > 1]

    if not candidates:
        return None

    # Prefer categorical columns with low cardinality
    cat_candidates = [c for c in candidates if df[c].dtype == "object" or df[c].nunique() <= 20]
    if cat_candidates:
        return cat_candidates[-1]

    # Otherwise pick numeric column with many unique values
    num_candidates = [c for c in candidates if df[c].dtype != "object"]
    if num_candidates:
        return num_candidates[-1]

    return None


def run_automl(df, target=None):
    if target is None:
        target = auto_detect_target(df)

    problem_type = detect_problem_type(df, target)

    # ================= UNSUPERVISED =================
    if problem_type == "unsupervised":
        X = df.select_dtypes(include="number").dropna()
        results = []

        if X.shape[1] < 2:
            return {
                "learning_type": "Unsupervised",
                "task": "Clustering",
                "metric": "Silhouette Score",
                "best_model": "Not Possible",
                "best_score": 0,
                "results": [],
                "cluster_features": X.columns.tolist(),
                "detected_target": None
            }

        models = {
            "KMeans": KMeans(n_clusters=3, random_state=42),
            "PCA + KMeans": Pipeline([
                ("pca", PCA(n_components=min(5, X.shape[1]))),
                ("kmeans", KMeans(n_clusters=3, random_state=42))
            ])
        }

        for name, model in models.items():
            try:
                labels = model.fit_predict(X)
                score = silhouette_score(X, labels)
                results.append({"model": name, "score": round(score, 3)})
            except:
                pass

        best = max(results, key=lambda x: x["score"]) if results else None

        return {
            "learning_type": "Unsupervised",
            "task": "Clustering",
            "metric": "Silhouette Score",
            "best_model": best["model"] if best else None,
            "best_score": best["score"] if best else None,
            "results": results,
            "cluster_features": X.columns.tolist(),
            "detected_target": None
        }

    # ================= SUPERVISED =================
    X = df.drop(columns=[target])
    y = df[target]

    numeric = X.select_dtypes(include="number").columns.tolist()
    categorical = X.select_dtypes(exclude="number").columns.tolist()

    preprocessor = ColumnTransformer([
        ("num", StandardScaler(), numeric),
        ("cat", OneHotEncoder(handle_unknown="ignore"), categorical)
    ])

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    if problem_type == "classification":
        models = {
            "Logistic Regression": LogisticRegression(max_iter=1000),
            "Random Forest": RandomForestClassifier(),
            "Gradient Boosting": GradientBoostingClassifier(),
            "SVM": SVC(),
            "KNN": KNeighborsClassifier(),
            "Naive Bayes": GaussianNB()
        }
        scorer = accuracy_score
        metric_name = "Accuracy"
    else:
        models = {
            "Linear Regression": LinearRegression(),
            "Random Forest Regressor": RandomForestRegressor(),
            "Gradient Boosting Regressor": GradientBoostingRegressor(),
            "SVR": SVR(),
            "KNN Regressor": KNeighborsRegressor()
        }
        scorer = r2_score
        metric_name = "R² Score"

    results = []

    for name, model in models.items():
        try:
            pipe = Pipeline([
                ("prep", preprocessor),
                ("model", model)
            ])
            pipe.fit(X_train, y_train)
            preds = pipe.predict(X_test)
            score = scorer(y_test, preds)
            results.append({"model": name, "score": round(score, 3)})
        except:
            pass

    best = max(results, key=lambda x: x["score"]) if results else None

    return {
        "learning_type": "Supervised",
        "task": problem_type.capitalize(),
        "metric": metric_name,
        "best_model": best["model"] if best else None,
        "best_score": best["score"] if best else None,
        "results": results,
        "x_features": {"numeric": numeric, "categorical": categorical},
        "detected_target": target
    }
