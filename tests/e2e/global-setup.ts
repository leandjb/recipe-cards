import { spawn, type ChildProcess } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PREVIEW_ORIGIN, PREVIEW_PORT, SITE_PATH } from '../helpers/e2e/page';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
const astroBin = join(repoRoot, 'node_modules/astro/bin/astro.mjs');
const READY_TIMEOUT_MS = 30_000;

const waitUntilServing = async (url: string): Promise<void> => {
  const deadline = Date.now() + READY_TIMEOUT_MS;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return;
      }
    } catch {
      // The preview server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`astro preview did not serve ${url} within ${String(READY_TIMEOUT_MS)} ms`);
};

// Serves the production build from dist/ for the e2e project.
export default async function setup(): Promise<() => void> {
  const server: ChildProcess = spawn(
    process.execPath,
    [astroBin, 'preview', '--host', '127.0.0.1', '--port', String(PREVIEW_PORT)],
    { cwd: repoRoot, stdio: 'inherit' },
  );
  await waitUntilServing(`${PREVIEW_ORIGIN}${SITE_PATH}`);
  return () => {
    server.kill('SIGTERM');
  };
}
