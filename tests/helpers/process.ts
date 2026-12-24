import { spawnSync } from 'node:child_process';

export interface CommandResult {
  readonly status: number | null;
  readonly output: string;
}

// Runs a command to completion and returns its exit status with stdout and stderr combined.
export function runCommand(
  command: string,
  args: readonly string[],
  options: { cwd: string; env?: Record<string, string> },
): CommandResult {
  const result = spawnSync(command, args, {
    cwd: options.cwd,
    env: { ...process.env, ...options.env },
    encoding: 'utf8',
  });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}
