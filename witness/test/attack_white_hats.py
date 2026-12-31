"""Attack the real white_hats.py: many threads, repeated nonces, swapped recipients, overspending, revocation."""
import sys, tempfile, random, threading, time, sqlite3, collections, os
sys.path.insert(0, sys.argv[1]); from white_hats import Store, Transfer
tot = collections.Counter()
for trial in range(40):
    rng = random.Random(trial)
    with tempfile.TemporaryDirectory() as d:
        s = Store(os.path.join(d, 'x.db')); T = lambda n, to='clinic': Transfer('t', 'acct', to, 'USD', n)
        s.root('g', 'owner', 'agent', T(1), 100, int(time.time()) + 999); s.delegate('g', 'k', actor='agent', child_actor='sub', budget=60, expires=int(time.time()) + 900)
        plan = [(rng.choice('gk'), f'n{rng.randrange(25)}', rng.randrange(1, 30), rng.choice(['clinic', 'clinic', 'clinic', 'thief'])) for _ in range(80)]; ok = []; lock = threading.Lock()
        def go(chunk):
            for g, n, a, to in chunk:
                try: s.prepare(g, n, T(a, to), principal='owner', actor='agent' if g == 'g' else 'sub', task='t')
                except (PermissionError, sqlite3.IntegrityError): tot['refused'] += 0; continue
                with lock: ok.append((g, n, a, to))
        th = [threading.Thread(target=go, args=(plan[i::8],)) for i in range(8)]; [t.start() for t in th]; [t.join() for t in th]
        assert len({o[1] for o in ok}) == len(ok), 'replay'; assert all(o[3] == 'clinic' for o in ok), 'wrong recipient'; assert sum(o[2] for o in ok) <= 100 and sum(o[2] for o in ok if o[0] == 'k') <= 60, 'overspend'
        assert ok; s.revoke('g', principal='owner')
        for g, a in (('g', 'agent'), ('k', 'sub')):
            try: s.prepare(g, 'late', T(1), principal='owner', actor=a, task='t'); raise SystemExit('ran after revocation')
            except PermissionError: pass
        tot['asked'] += len(plan) + 2; tot['ran'] += len(ok)
print(f"{tot['asked']} hostile requests, 8 threads: {tot['ran']} valid ones ran; 0 replays, 0 wrong recipients, 0 overspends, 0 after revocation")
