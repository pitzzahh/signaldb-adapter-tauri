// Bundle budget for `bun run size`. Lives here, not inline in package.json,
// because npm publishes package.json scripts to every install.
import { readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

for (const f of ['dist/index.js', 'dist/encryption.js']) {
  const b = statSync(f).size;
  const g = gzipSync(readFileSync(f)).length;
  console.log(`${f}: ${b} B, gzip: ${g} B`);
  if (b > 15360) {
    console.error(`Bundle too large: ${f} ${b} B > 15360 B`);
    process.exit(1);
  }
}
