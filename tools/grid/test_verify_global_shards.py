#!/usr/bin/env python3
"""Tests for tools/grid/verify_global_shards.py (run: python3 tools/grid/test_verify_global_shards.py)."""
import json
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import verify_global_shards as V  # noqa: E402

checks = 0


def ok(cond, msg):
    global checks
    if not cond:
        raise AssertionError(msg)
    checks += 1
    print('  ok ' + msg)


def build(root):
    os.makedirs(os.path.join(root, 'countries'))
    os.makedirs(os.path.join(root, 'capacity'))
    for code in ('AAA', 'BBB'):
        with open(os.path.join(root, 'countries', code + '.json'), 'w') as f:
            json.dump({'code': code, 'rows': [[2024, 1.0], [2023, None]]}, f)
        with open(os.path.join(root, 'capacity', code + '.json'), 'w') as f:
            json.dump({'code': code, 'rows': [[2022, 3.0]]}, f)
    countries = [{'code': c, 'name': c, 'rows': 2} for c in ('AAA', 'BBB')]
    capacity = [{'code': c, 'name': c, 'rows': 1} for c in ('AAA', 'BBB')]
    V._dump(os.path.join(root, 'manifest.json'), {'schema': 't', 'geographies': 2, 'countries': countries})
    V._dump(os.path.join(root, 'capacity-manifest.json'), {'schema': 't', 'countries': capacity})


with tempfile.TemporaryDirectory() as root:
    build(root)
    ok(any('has no sha256' in p for p in V.verify(root)), 'hashes are required: a manifest without them fails')
    ok(V.update(root) == 4, 'update writes one hash per shard in both manifests')
    ok(V.verify(root) == [], 'a freshly hashed library verifies')
    ok(V.update(root) == 0, 'a second update changes nothing')

    p = os.path.join(root, 'countries', 'AAA.json')
    original = open(p).read()
    open(p, 'w').write(original.replace('1.0', '1.5'))
    ok(any('AAA.json does not match' in x for x in V.verify(root)), 'an edited shard is caught')
    open(p, 'w').write(original)
    ok(V.verify(root) == [], 'restoring the bytes verifies again')

    extra = os.path.join(root, 'capacity', 'ZZZ.json')
    open(extra, 'w').write('{}')
    ok(any('ZZZ.json is on disk but not listed' in x for x in V.verify(root)), 'an unlisted shard file is caught')
    os.remove(extra)

    os.remove(os.path.join(root, 'capacity', 'BBB.json'))
    ok(any('BBB.json is listed but missing' in x for x in V.verify(root)), 'a missing shard is caught')
    open(os.path.join(root, 'capacity', 'BBB.json'), 'w').write(json.dumps({'code': 'BBB', 'rows': [[2022, 3.0]]}))
    ok(V.verify(root) == [], 'recreating identical bytes verifies')

    m = V._load(os.path.join(root, 'manifest.json'))
    m['geographies'] = 3
    V._dump(os.path.join(root, 'manifest.json'), m)
    ok(any('geographies says 3 but lists 2' in x for x in V.verify(root)), 'a wrong geography count is caught')
    m['geographies'] = 2
    m['countries'][0]['rows'] = 9
    V._dump(os.path.join(root, 'manifest.json'), m)
    ok(any('lists 9 rows but the shard has 2' in x for x in V.verify(root)), 'a wrong row count is caught')

    m['countries'][0]['rows'] = 2
    V._dump(os.path.join(root, 'manifest.json'), m)
    open(os.path.join(root, 'countries', 'AAA.json'), 'w').write('{"code":"AAA","rows":[[1],[2]]}')
    script = os.path.join(HERE, 'verify_global_shards.py')
    bad = subprocess.run([sys.executable, script, root], capture_output=True, text=True)
    ok(bad.returncode == 1 and 'FAIL' in bad.stdout, 'the command exits 1 and prints FAIL on a problem')
    subprocess.run([sys.executable, script, '--update', root], capture_output=True, text=True)
    good = subprocess.run([sys.executable, script, root], capture_output=True, text=True)
    ok(good.returncode == 0, 'the command exits 0 on a clean library')

real = subprocess.run([sys.executable, os.path.join(HERE, 'verify_global_shards.py')], capture_output=True, text=True)
ok(real.returncode == 0, 'the committed grid/data/global library verifies: ' + real.stdout.strip().splitlines()[-1])
print(json.dumps({'checks': checks}))
