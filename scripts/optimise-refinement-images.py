"""Optional evidence-only tooling: install Pillow locally; not an app dependency."""
import hashlib
import json
from pathlib import Path
from PIL import Image

manifest = Path('docs/screenshots/refinement/image-manifest.json')
records = {r['file']: r for r in json.loads(manifest.read_text())} if manifest.exists() else {}
for root in ('docs/screenshots/refinement', 'docs/screenshots/portfolio'):
    for source in Path(root).rglob('*.png'):
        target = source.with_suffix('.webp')
        with Image.open(source) as image:
            image.save(target, format='WEBP', lossless=True, method=6)
            with Image.open(target) as check:
                assert check.convert('RGBA').tobytes() == image.convert('RGBA').tobytes()
        records[str(target)] = {
            'file': str(target), 'pngBytes': source.stat().st_size,
            'webpBytes': target.stat().st_size, 'lossless': True,
            'sha256': hashlib.sha256(target.read_bytes()).hexdigest(),
        }
        source.unlink()
manifest.write_text(json.dumps(list(records.values()), indent=2) + '\n')
