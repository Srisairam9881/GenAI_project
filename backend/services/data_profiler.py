def profile_data(df):
    numeric = df.select_dtypes(include="number").columns.tolist()
    categorical = df.select_dtypes(exclude="number").columns.tolist()

    missing = int(df.isna().sum().sum())
    duplicates = int(df.duplicated().sum())

    issues = []
    if missing > 0:
        issues.append("Missing values detected")
    if duplicates > 0:
        issues.append("Duplicate rows detected")

    return {
        "rows": df.shape[0],
        "columns": df.shape[1],
        "numeric": numeric,
        "categorical": categorical,
        "missing": missing,
        "duplicates": duplicates,
        "issues": issues,
        "ml_ready": len(issues) == 0
    }
