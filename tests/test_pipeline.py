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
