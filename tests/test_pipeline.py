from pathlib import Path
import pytest
from backend.ingest import ingest
from backend.db import connect


def test_failed_rebuild_rolls_back_published_data(monkeypatch):
    with connect() as c:
        before=c.execute('SELECT max(run_id) AS id FROM ops.runs').fetchone()['id']
        count=c.execute('SELECT count(*) AS n FROM warehouse.fact_order').fetchone()['n']
    original=Path.read_text
    def broken_model(path,*args,**kwargs):
        content=original(path,*args,**kwargs)
        return content+'\nSELECT 1/0;' if path.name=='model.sql' else content
    monkeypatch.setattr(Path,'read_text',broken_model)
    with pytest.raises(Exception,match='division by zero'):
        ingest()
    with connect() as c:
        assert c.execute('SELECT max(run_id) AS id FROM ops.runs').fetchone()['id']==before
        assert c.execute('SELECT count(*) AS n FROM warehouse.fact_order').fetchone()['n']==count
        latest=c.execute('SELECT * FROM ops.attempts ORDER BY started_at DESC LIMIT 1').fetchone()
        assert latest['status']=='failed'
        assert latest['error']=='DivisionByZero'


def test_remote_copy_batches_preserve_real_review_records_byte_for_byte():
    """Quoted/multiline review records must survive transport batching unchanged."""
    import csv
    import hashlib
    import io
    from contextlib import contextmanager
    from backend.ingest import copy_source, ROOT, FILES

    source = ROOT / 'data/raw' / FILES['reviews']
    original = source.read_bytes()
    header = original.partition(b'\n')[0] + b'\n'
    digest = hashlib.sha256(header)
    batches = []

    class Cursor:
        @contextmanager
        def copy(self, statement):
            buffer = io.BytesIO()
            yield buffer
            payload = buffer.getvalue()
            assert payload.startswith(header)
            records = list(csv.reader(io.StringIO(payload.decode()), strict=True))
            assert 1 <= len(records)-1 <= 317
            batches.append(len(records)-1)
            digest.update(payload[len(header):])

    class Connection:
        def cursor(self):
            return Cursor()

    copy_source(Connection(), 'reviews', source, batch_rows=317)
    assert len(batches) > 1
    assert digest.digest() == hashlib.sha256(original).digest()
