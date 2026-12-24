import type { ConventionViolation } from './violation';

const TEST_FILE = /\.(test|spec)\.[cm]?[jt]sx?$/;

export function checkNoTestsInSrc(filePaths: readonly string[]): ConventionViolation[] {
  return filePaths
    .filter((file) => file.startsWith('src/') && TEST_FILE.test(file))
    .map((file) => ({ file, message: 'test files must not live under src/' }));
}
