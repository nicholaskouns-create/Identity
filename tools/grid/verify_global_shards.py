#!/usr/bin/env python3
"""Check (or refresh) the SHA-256 of every shard in the local global-electricity library.

grid/data/global/manifest.json and capacity-manifest.json list each geography; each entry carries
"sha256", the hash of that shard's file bytes (countries/CODE.json, capacity/CODE.json). This script

  python3 tools/grid/verify_global_shards.py            check: exit 1 on any mismatch
  python3 tools/grid/verify_global_shards.py --update   rewrite the manifests with the current hashes

The check fails when a shard's bytes differ from its recorded hash, when a manifest entry has no hash or no
file, when a file in a shard directory is not listed, or when a manifest's counts disagree with its listing.
Use --update only after a deliberate data refresh, and review the diff: a changed hash is a changed dataset.
"""
import hashlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_ROOT = os.path.normpath(os.path.join(HERE, '..', '..', 'grid', 'data', 'global'))
# manifest file, shard directory, key holding the geography count (None = no count recorded)
LIBRARIES = (
    ('manifest.json', 'countries', 'geographies'),
    ('capacity-manifest.json', 'capacity', None),
)


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for block in iter(lambda: f.read(1 << 20), b''):
            h.update(block)
    return h.hexdigest()


def _load(path):
    with open(path, encoding='utf-8') as f:
        text = f.read()
    return json.loads(text)


def _dump(path, data):
    # The manifests are one compact line with no trailing newline; keep that so a refresh diffs only the hashes.
    with open(path, 'w', encoding='utf-8', newline='') as f:
        f.write(json.dumps(data, separators=(',', ':'), ensure_ascii=False))


def verify(root=DEFAULT_ROOT):
    """Return a list of problems (empty when every shard matches)."""
    problems = []
    for manifest_name, shard_dir, count_key in LIBRARIES:
        mpath = os.path.join(root, manifest_name)
        if not os.path.exists(mpath):
            problems.append('%s: missing' % manifest_name)
            continue
        m = _load(mpath)
        entries = m.get('countries', [])
        codes = [e.get('code') for e in entries]
        if len(set(codes)) != len(codes):
            problems.append('%s: duplicate geography codes' % manifest_name)
        if count_key and m.get(count_key) != len(entries):
            problems.append('%s: %s says %s but lists %d' % (manifest_name, count_key, m.get(count_key), len(entries)))
        listed = set()
        for e in entries:
            code = e.get('code')
            fname = '%s.json' % code
            listed.add(fname)
            path = os.path.join(root, shard_dir, fname)
            want = e.get('sha256')
            if not want:
                problems.append('%s: %s has no sha256' % (manifest_name, code))
            if not os.path.exists(path):
                problems.append('%s: %s/%s is listed but missing' % (manifest_name, shard_dir, fname))
                continue
            if want and sha256_file(path) != want:
                problems.append('%s: %s/%s does not match its recorded sha256' % (manifest_name, shard_dir, fname))
            if 'rows' in e:
                n = len(_load(path).get('rows', []))
                if n != e['rows']:
                    problems.append('%s: %s lists %s rows but the shard has %d' % (manifest_name, code, e['rows'], n))
        ddir = os.path.join(root, shard_dir)
        if os.path.isdir(ddir):
            for fname in sorted(os.listdir(ddir)):
                if fname not in listed:
                    problems.append('%s: %s/%s is on disk but not listed' % (manifest_name, shard_dir, fname))
    return problems


def update(root=DEFAULT_ROOT):
    """Write the current shard hashes into the manifests. Returns the number of entries changed."""
    changed = 0
    for manifest_name, shard_dir, _ in LIBRARIES:
        mpath = os.path.join(root, manifest_name)
        m = _load(mpath)
        for e in m['countries']:
            digest = sha256_file(os.path.join(root, shard_dir, '%s.json' % e['code']))
            if e.get('sha256') != digest:
                e['sha256'] = digest
                changed += 1
        _dump(mpath, m)
    return changed


def main(argv):
    root = DEFAULT_ROOT
    args = [a for a in argv if a != '--update']
    if args:
        root = args[0]
    if '--update' in argv:
        print('updated %d shard hashes' % update(root))
    problems = verify(root)
    for p in problems:
        print('FAIL ' + p)
    if problems:
        print('%d problem(s)' % len(problems))
        return 1
    print('ok: every shard in %s matches its recorded sha256' % os.path.relpath(root))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
