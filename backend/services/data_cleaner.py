import pandas as pd
import numpy as np

def clean_for_ml(df):
    df = df.copy()
    report = []

    before = len(df)
    df.drop_duplicates(inplace=True)
    if before != len(df):
        report.append(f"Removed {before - len(df)} duplicate rows")

    constant_cols = [c for c in df.columns if df[c].nunique() <= 1]
    if constant_cols:
        df.drop(columns=constant_cols, inplace=True)
        report.append(f"Removed constant columns: {constant_cols}")

    for col in df.select_dtypes(include="number"):
        if df[col].isna().sum() > 0:
            df[col] = df[col].fillna(df[col].median())
            report.append(f"Filled missing numeric values in {col}")

    for col in df.select_dtypes(exclude="number"):
        if df[col].isna().sum() > 0:
            df[col] = df[col].fillna("Unknown")
            report.append(f"Filled missing categorical values in {col}")

    if not report:
        report.append("Dataset already clean")

    return df, report
