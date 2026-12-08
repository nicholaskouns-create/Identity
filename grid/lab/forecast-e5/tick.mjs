// GRID E5 clock stamp. Issues one v2 E47 NodeClock tick (Time: security/e47-signed-tick.mjs) for one
// commitment. The clock is run across the forecast horizon, one coordinate unit per 5-minute interval
// from the last CAISO sample to the target end, so the signed reading (coordinate time, proper time,
// phase time, lapse, each an exact fraction) belongs to this forecast. The tick's action carries the
// SHA-256 of the commitment without its clock block, and `previous` chains it to the last E5 tick.
// The key is made for this run; its public half goes into the commitment, which the workflow attests
// through Sigstore under the campaign workflow's identity.
//
//   node tick.mjs <Time checkout>          env REPOSITORY COMMIT RUN ACTION PREVIOUS COORDINATE_DT
//   node tick.mjs <Time checkout> replay   stdin: JSON list of horizons; stdout: the clock readings
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const dir = resolve(process.argv[2] || '.time');
const load = p => import(pathToFileURL(resolve(dir, p)).href);

if (process.argv[3] === 'replay') {
  const { NodeClock } = await load('engine/sim.js');
  const { fromDouble, str } = await load('engine/rational-pi.js');
  const exact = x => str(fromDouble(x));
  const out = JSON.parse(readFileSync(0, 'utf8')).map(dt => {
    const clock = new NodeClock();
    clock.advance(dt);
    const s = clock.state();
    return { tau: exact(s.tau), coordinate_t: exact(s.t), phase_time: exact(s.phaseTime), lapse: exact(s.lapse) };
  });
  process.stdout.write(JSON.stringify(out));
} else {
  const { issueExact, checkExact, keys } = await load('security/e47-signed-tick.mjs');
  const env = process.env;
  const dt = Number(env.COORDINATE_DT || 1);
  if (!Number.isSafeInteger(dt) || dt < 1) throw Error('COORDINATE_DT must be a positive integer');
  const args = { repository: env.REPOSITORY, commit: env.COMMIT, run: env.RUN, action: env.ACTION };
  const { privateKey, publicKey } = keys();
  const receipt = issueExact({ ...args, privateKey, coordinateDt: dt, previous: env.PREVIOUS || '0'.repeat(64) });
  checkExact(receipt, { ...args, publicKey });
  const publicRaw = publicKey.export({ format: 'der', type: 'spki' }).subarray(-32).toString('base64');
  process.stdout.write(JSON.stringify({ receipt, public_key: publicRaw }));
}
