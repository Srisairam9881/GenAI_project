from flask import Blueprint, request, jsonify, send_file
from flask_jwt_extended import jwt_required, get_jwt_identity
from io import BytesIO

from services.csv_loader import load_csv_safely
from services.data_cleaner import clean_for_ml
from services.data_profiler import profile_data
from automl.automl import run_automl
from services.perplexity_chat import chat_with_dataset,generate_model_code
from services.perplexity_decision import decide_ml_strategy

ml_bp = Blueprint("ml", __name__, url_prefix="/api/ml")

# =====================================================
# In-memory user dataset store (TEMP until logout)
# =====================================================
USER_DATASETS = {}


def get_user_data(user_id: int):
    if user_id not in USER_DATASETS:
        USER_DATASETS[user_id] = {
            "raw": None,
            "cleaned": None,
            "report": []
        }
    return USER_DATASETS[user_id]


def get_active_df(user_id: int):
    data = get_user_data(user_id)
    return data["cleaned"] if data["cleaned"] is not None else data["raw"]


# =====================================================
# UPLOAD CSV
# =====================================================
@ml_bp.route("/upload", methods=["POST"])
@jwt_required()
def upload():
    user_id = int(get_jwt_identity())
    data = get_user_data(user_id)

    if "file" not in request.files:
        return jsonify({"message": "File missing"}), 400

    file = request.files["file"]

    data["raw"] = load_csv_safely(file)
    data["cleaned"] = None
    data["report"] = []

    return jsonify({
        "message": "Uploaded successfully",
        "columns": data["raw"].columns.tolist()
    })


# =====================================================
# PROFILE DATASET
# =====================================================
@ml_bp.route("/profile", methods=["GET"])
@jwt_required()
def profile():
    user_id = int(get_jwt_identity())
    df = get_active_df(user_id)

    if df is None:
        return jsonify({"message": "No dataset"}), 400

    prof = profile_data(df)

    return jsonify({
        **prof,
        "columns": df.columns.tolist()
    })

# =====================================================
# CLEAN DATASET
# =====================================================
@ml_bp.route("/clean", methods=["POST"])
@jwt_required()
def clean():
    user_id = int(get_jwt_identity())
    data = get_user_data(user_id)

    if data["raw"] is None:
        return jsonify({"message": "Upload dataset first"}), 400

    data["cleaned"], data["report"] = clean_for_ml(data["raw"])

    return jsonify({
        "report": data["report"]
    })


# =====================================================
# AUTOML
# =====================================================

@ml_bp.route("/automl", methods=["POST"])
@jwt_required()
def automl():
    user_id = int(get_jwt_identity())
    df = get_active_df(user_id)

    # ❌ No dataset
    if df is None:
        return jsonify({
            "message": "Upload dataset first"
        }), 400

    # 🧠 Ask Gemini to decide strategy (SAFE – never crashes)
    decision = decide_ml_strategy(df)

    # 🎯 Run AutoML using Gemini-selected (or fallback) target
    try:
        result = run_automl(
            df,
            target=decision.get("target")
        )
    except Exception as e:
        # ❌ AutoML itself failed (rare but possible)
        return jsonify({
            "message": "❌ AutoML execution failed",
            "error": str(e),
            "ai_decision": decision
        }), 500

    # 🧩 Attach Gemini decision + message to response
    result["ai_decision"] = decision

    return jsonify(result), 200


# =====================================================
# CHAT WITH DATASET (GEMINI)
# =====================================================
@ml_bp.route("/chat", methods=["POST"])
@jwt_required()
def chat():
    user_id = int(get_jwt_identity())
    df = get_active_df(user_id)

    if df is None:
        return jsonify({"answer": "Upload dataset first"}), 400

    payload = request.get_json()
    question = payload.get("question")

    if not question:
        return jsonify({"answer": "Question missing"}), 400

    answer = chat_with_dataset(df, question)

    return jsonify({"answer": answer})



# =====================================================
# DOWNLOAD CLEANED CSV
# =====================================================

@ml_bp.route("/download", methods=["GET"])
@jwt_required()
def download():
    user_id = int(get_jwt_identity())
    data = get_user_data(user_id)

    if data["cleaned"] is None:
        return jsonify({"message": "Clean dataset first"}), 400

    buffer = BytesIO()
    data["cleaned"].to_csv(buffer, index=False)
    buffer.seek(0)

    return send_file(
        buffer,
        as_attachment=True,
        download_name="cleaned.csv",
        mimetype="text/csv"
    )


# =====================================================
# GET CODE Best Model
# =====================================================
@ml_bp.route("/best-model-code", methods=["POST"])
@jwt_required()
def best_model_code():
    user_id = int(get_jwt_identity())
    df = get_active_df(user_id)

    payload = request.get_json()
    best_model = payload.get("model")

    if not best_model:
        return jsonify({"code": "# ❌ Model name missing"}), 400

    code_text = generate_model_code(df, best_model)
    return jsonify({"code": code_text})
