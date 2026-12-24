#!/usr/bin/env node
/** Compiles the separate maps whose packs are out of date, two at a time. Arguments: map keys, default all. */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { YOGYA_MAPS } from '../../src/data/yogya-maps.js';

const keys = process.argv.slice(2), queue = (keys.length ? keys : Object.keys(YOGYA_MAPS)).filter(k => k !== 'kota' && fs.existsSync(`public/data/yogya-${k}.json.gz`));
let failed = 0;
const run = key => new Promise(done => {
  let log = '';
  const p = spawn(process.execPath, ['scripts/compile-world.mjs', `--yogya=${key}`, '--if-stale']);
  p.stdout.on('data', d => { log += d; }); p.stderr.on('data', d => { log += d; });
  p.on('exit', code => {
    if (code) { failed++; console.error(`[compile-maps] ${key} failed\n${log}`); }
    else console.log(`[compile-maps] ${key}: ${/Up-to-date, skipping/.test(log) ? 'up to date' : 'compiled'}`);
    done();
  });
});
await Promise.all([0, 1].map(async () => { while (queue.length) await run(queue.shift()); }));
process.exit(failed ? 1 : 0);
