"""Compare the five published analytical contracts without embedding transactions."""
import argparse
import json
import time
import urllib.request

PATHS = ['overview','overview?start=2018-08-01&end=2018-08-31&state=SP',
         'merchants?start=2018-08-01&end=2018-08-31&limit=100','fulfilment','cohorts']
parser = argparse.ArgumentParser()
parser.add_argument('--base', required=True)
source = parser.add_mutually_exclusive_group(required=True)
source.add_argument('--reference')
source.add_argument('--baseline-file')
args = parser.parse_args()
measurements = []
baseline = json.loads(__import__('pathlib').Path(args.baseline_file).read_text()) if args.baseline_file else None
for path in PATHS:
    if baseline is not None:
        expected = baseline[path]
    else:
        with urllib.request.urlopen(args.reference.rstrip('/')+'/api/'+path,timeout=60) as response:
            expected = json.load(response)
    started = time.monotonic()
    with urllib.request.urlopen(args.base.rstrip('/')+'/api/'+path,timeout=120) as response:
        actual = json.load(response)
    assert actual == expected, 'Analytical contract differs: '+path
    if path == 'overview':
        assert actual['summary']['gmv'] == 13494400.74
        assert actual['summary']['orders'] == 98199
        assert actual['summary']['active_merchants'] == 3053
    measurements.append({'path':path,'exactMatch':True,'responseSeconds':round(time.monotonic()-started,3)})
print(json.dumps(measurements,indent=2))
