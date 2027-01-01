// After a build: writes /offline.json, the list of files that can be kept on a phone, and /sw.js, which keeps them.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import type { Plugin } from 'vite';

const print = (text: string | Buffer) => createHash('sha256').update(text).digest('hex').slice(0, 8);
/** Not needed to play: this page, old picture folders no game uses, and fonts for browsers from before 2018. */
const SKIP = [/^\/(sw\.js|offline\.json|_headers)$/, /^\/landing\//, /^\/assets\/(market-square|traditional-clothes)\//, /^\/assets\/(Admin|Landing)-/, /\.(woff|svg\.map)$/];
/** Enough to open the island: our own code and letters, the opening and the island itself. */
const CORE = [/^\/$/, /^\/assets\/[^/]+\.(js|css|woff2)$/, /^\/(loader|opening|brand|places)\//, /^\/models\/spelltune_island\.glb$/, /^\/manifest\.webmanifest$/, /^\/icons\/(favicon-48|icon-192)\.png$/];

export function offline(): Plugin {
  let out = 'dist';
  return {
    name: 'spelltune-offline',
    apply: 'build',
    configResolved(config) { out = config.build.outDir; },
    closeBundle() {
      const files: Record<string, [print: string, size: number]> = {};
      for (const entry of readdirSync(out, { recursive: true, withFileTypes: true })) {
        if (!entry.isFile()) continue;
        const from = `${entry.parentPath}/${entry.name}`.replaceAll('\\', '/');
        const path = from.slice(from.indexOf(`${out}/`) + out.length).replace(/^\/index\.html$/, '/');
        if (SKIP.some((rule) => rule.test(path))) continue;
        const data = readFileSync(from);
        files[path] = [print(data), data.length];
      }
      const core = Object.keys(files).filter((path) => CORE.some((rule) => rule.test(path)));
      const worker = readFileSync('src/offline/worker.js', 'utf8');
      const build = print(worker + JSON.stringify(files));
      writeFileSync(`${out}/offline.json`, JSON.stringify({ build, core, files }));
      writeFileSync(`${out}/sw.js`, worker.replace('__BUILD__', build));
    },
  };
}
