import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Tracked and not-ignored files, relative to the repository root.
export const listTrackedFiles = (root: string): string[] =>
  execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
    cwd: root,
    encoding: 'utf8',
  })
    .split('\n')
    .filter((file) => file.length > 0);

export interface SourceFile {
  readonly file: string;
  readonly content: string;
}

// Text contents of the tracked files under a path prefix. Binary files are skipped.
export const readTrackedTextFiles = (root: string, prefix: string): SourceFile[] =>
  listTrackedFiles(root)
    .filter((file) => file.startsWith(prefix))
    .flatMap((file) => {
      const absolute = join(root, file);
      if (!existsSync(absolute)) {
        return [];
      }
      const bytes = readFileSync(absolute);
      return bytes.includes(0) ? [] : [{ file, content: bytes.toString('utf8') }];
    });
