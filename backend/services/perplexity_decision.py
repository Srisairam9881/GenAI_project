import json
import re
import os
import pandas as pd
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(
    api_key=os.getenv("PerplexityAI_API_KEY"),
    base_url="https://api.perplexity.ai"
)


def decide_ml_strategy(df):
    prompt = f"""
You are an AutoML decision engine.

Dataset:
Columns: {list(df.columns)}
Rows: {len(df)}

Decide and respond ONLY with valid JSON:

{{
  "learning_type": "Supervised | Unsupervised",
  "task": "Classification | Regression | Clustering",
  "target": "column_name or null"
}}
"""

    try:
        response = client.chat.completions.create(
            model="sonar",
            messages=[
                {
                    "role": "system",
                    "content": "Return ONLY valid JSON. No explanations."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0
        )

        text = response.choices[0].message.content.strip()

        # 🔍 Extract JSON safely
        match = re.search(r"\{[\s\S]*\}", text)

        if not match:
            return {
                "learning_type": "Unsupervised",
                "task": "Clustering",
                "target": None,
                "message": "⚠️ Perplexity response invalid. Fallback to clustering."
            }

        return json.loads(match.group())

    # 🔴 RATE LIMIT / QUOTA ERROR
    except Exception as e:
        msg = str(e).lower()

        if "rate" in msg or "quota" in msg or "limit" in msg:
            return {
                "learning_type": "Unsupervised",
                "task": "Clustering",
                "target": None,
                "message": "❌ Perplexity free limit exceeded. AutoML ran in fallback mode."
            }

        print("Perplexity error:", str(e))
        return {
            "learning_type": "Unsupervised",
            "task": "Clustering",
            "target": None,
            "message": "❌ Perplexity service error. Please try again later."
        }

def advance_decide_ml_strategy(df: pd.DataFrame):

    # ====================================
    # 1) SMART LOCAL FALLBACK
    # ====================================
    def local_fallback():

        best_class = None
        best_reg = None

        for col in df.columns:

            unique = df[col].nunique(dropna=True)

            # classification candidate
            if 2 <= unique <= 20:
                best_class = col

            # regression candidate
            if df[col].dtype.kind in "fi" and unique > 20:
                best_reg = col

        if best_class:
            return {
                "learning_type": "Supervised",
                "task": "Classification",
                "target": best_class,
                "message": "Local heuristic used"
            }

        if best_reg:
            return {
                "learning_type": "Supervised",
                "task": "Regression",
                "target": best_reg,
                "message": "Local heuristic used"
            }

        return {
            "learning_type": "Unsupervised",
            "task": "Clustering",
            "target": None,
            "message": "Local fallback to clustering"
        }

    # ====================================
    # 2) PREP DATA SUMMARY (SAFE SIZE)
    # ====================================
    sample_cols = list(df.columns[:30])

    dtype_summary = {
        col: str(df[col].dtype)
        for col in sample_cols
    }

    unique_summary = {
        col: int(df[col].nunique())
        for col in sample_cols
    }

    rows = len(df)

    # ====================================
    # 3) PROMPT
    # ====================================
    prompt = f"""
You are an AutoML decision engine.

Dataset Summary:
Rows: {rows}
Columns: {sample_cols}
Dtypes: {dtype_summary}
Unique counts: {unique_summary}

Choose the most suitable ML setup.

Return ONLY JSON:

{{
  "learning_type": "Supervised or Unsupervised",
  "task": "Classification or Regression or Clustering",
  "target": "column_name or null"
}}
"""

    # ====================================
    # 4) LLM CALL
    # ====================================
    try:

        response = client.chat.completions.create(
            model="sonar",
            messages=[
                {
                    "role": "system",
                    "content": "Return ONLY valid JSON."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0,
            max_tokens=120,
            timeout=20
        )

        text = response.choices[0].message.content.strip()

        # Extract JSON safely
        match = re.search(r"\{[\s\S]*\}", text)

        if not match:
            return local_fallback()

        result = json.loads(match.group())

        # ====================================
        # 5) VALIDATION
        # ====================================
        target = result.get("target")

        if target and target not in df.columns:
            return local_fallback()

        if result.get("task") not in [
            "Classification","Regression","Clustering"
        ]:
            return local_fallback()

        return result

    # ====================================
    # 6) ERROR HANDLING
    # ====================================
    except Exception as e:

        msg = str(e).lower()

        if any(k in msg for k in ["rate","quota","limit"]):
            return local_fallback()

        print("Perplexity error:", str(e))
        return local_fallback()
