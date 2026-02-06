import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

# Perplexity uses OpenAI-compatible API
client = OpenAI(
    api_key=os.getenv("PerplexityAI_API_KEY"),
    base_url="https://api.perplexity.ai"
)


# =====================================================
# CHAT WITH DATASET
# =====================================================
def chat_with_dataset(df, question):
    if df is None:
        return "❌ Upload a dataset first."

    prompt = f"""
You are a senior data scientist.

Dataset info:
- Columns: {list(df.columns)}
- Rows: {len(df)}

User question:
{question}

Answer clearly, concisely, and with data reasoning.
"""

    try:
        response = client.chat.completions.create(
            model="sonar",
            messages=[
                {
                    "role": "system",
                    "content": "You are a helpful data science assistant."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.2
        )

        return response.choices[0].message.content.strip()

    except Exception as e:
        msg = str(e).lower()

        if "rate" in msg or "quota" in msg or "limit" in msg:
            return "❌ Chat limit over. Please try again later."

        return "❌ Server error. Please try again."


# =====================================================
# GENERATE MODEL CODE
# =====================================================
def generate_model_code(df, best_model: str) -> str:
    """
    Generate ready-to-run Python code for the best AutoML model using Perplexity AI.
    """

    if df is None:
        return "# ❌ No dataset uploaded"

    columns = list(df.columns)
    rows = len(df)

    prompt = f"""
You are a senior data scientist.

The user has a dataset with:
- Rows: {rows}
- Columns: {columns}

They ran AutoML and the best model is:
{best_model}

Write a READY-TO-RUN Python script that:
1. Loads the dataset from CSV
2. Cleans and preprocesses the data
3. Splits into train/test
4. Trains the model: {best_model}
5. Evaluates the model:
   - Accuracy for classification
   - MSE for regression
6. Uses sklearn
7. Has clear comments
8. Is copy-paste executable

Return ONLY the Python code.
"""

    try:
        response = client.chat.completions.create(
            model="sonar",
            messages=[
                {
                    "role": "system",
                    "content": "Return ONLY valid Python code. No explanations."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0
        )

        return response.choices[0].message.content.strip()

    except Exception as e:
        msg = str(e).lower()

        if "rate" in msg or "quota" in msg or "limit" in msg:
            return "# ❌ Perplexity free limit exceeded. Please try again later."

        return f"# ❌ Failed to generate code: {e}"
