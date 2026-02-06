import pandas as pd

def load_csv_safely(file):
    """
    Robust CSV loader:
    - Handles encoding issues
    - Handles bad rows
    - Auto-detects delimiter
    """

    try:
        # First try UTF-8
        return pd.read_csv(
            file,
            encoding="utf-8",
            sep=None,
            engine="python",
            on_bad_lines="skip"
        )

    except UnicodeDecodeError:
        file.seek(0)  # reset file pointer

        try:
            # Common Windows encoding
            return pd.read_csv(
                file,
                encoding="cp1252",
                sep=None,
                engine="python",
                on_bad_lines="skip"
            )
        except UnicodeDecodeError:
            file.seek(0)

            # Last-resort fallback (never fails)
            return pd.read_csv(
                file,
                encoding="latin1",
                sep=None,
                engine="python",
                on_bad_lines="skip"
            )
