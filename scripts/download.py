"""Download only the official public Olist archive. No mirrors or synthetic fallback."""
from pathlib import Path
import urllib.request
import zipfile

URL = 'https://www.kaggle.com/api/v1/datasets/download/olistbr/brazilian-ecommerce'
root = Path(__file__).resolve().parents[1] / 'data'
root.mkdir(exist_ok=True)
archive = root / 'olist.zip'
try:
    urllib.request.urlretrieve(URL, archive)
    with zipfile.ZipFile(archive) as z:
        for entry in z.infolist():
            if Path(entry.filename).name != entry.filename or not entry.filename.endswith('.csv'):
                raise ValueError('Unexpected archive path')
        z.extractall(root / 'raw')
except Exception as exc:
    raise SystemExit(f'Official download failed: {exc}. Sign in to Kaggle, download the Olist archive, and extract CSVs into data/raw/. Never put credentials in this project.')
print('Official archive extracted to data/raw/')
