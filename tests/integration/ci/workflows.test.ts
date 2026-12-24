import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { describe, it, expect } from 'vitest';

interface Step {
  readonly uses?: string;
  readonly run?: string;
  readonly if?: string;
  readonly with?: Record<string, unknown>;
}

interface Job {
  readonly needs?: string | readonly string[];
  readonly permissions?: Record<string, string>;
  readonly steps?: readonly Step[];
}

interface Workflow {
  readonly on?: unknown;
  readonly permissions?: Record<string, string>;
  readonly jobs?: Record<string, Job>;
}

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

const loadWorkflow = (name: string): Workflow =>
  parse(readFileSync(join(repoRoot, '.github/workflows', name), 'utf8')) as Workflow;

const triggersOf = (workflow: Workflow): Record<string, unknown> => {
  const triggers = workflow.on;
  if (typeof triggers === 'string') {
    return { [triggers]: null };
  }
  if (Array.isArray(triggers)) {
    return Object.fromEntries(triggers.map((name: string) => [name, null]));
  }
  return (triggers ?? {}) as Record<string, unknown>;
};

const pathOf = (step: Step): string => {
  const value = step.with?.['path'];
  return typeof value === 'string' ? value : '';
};

const jobsOf = (workflow: Workflow): Record<string, Job> => workflow.jobs ?? {};

const stepsOf = (workflow: Workflow): Step[] =>
  Object.values(jobsOf(workflow)).flatMap((job) => [...(job.steps ?? [])]);

const runsOf = (workflow: Workflow): string[] =>
  stepsOf(workflow)
    .map((step) => step.run ?? '')
    .filter((run) => run !== '');

const needsOf = (job: Job): string[] => {
  if (job.needs === undefined) {
    return [];
  }
  return typeof job.needs === 'string' ? [job.needs] : [...job.needs];
};

const permissionsOf = (workflow: Workflow, job: Job): Record<string, string> =>
  job.permissions ?? workflow.permissions ?? {};

describe('CI workflow', () => {
  it('runs on push and pull_request', () => {
    // Arrange
    const workflow = loadWorkflow('ci.yml');

    // Act
    const triggers = Object.keys(triggersOf(workflow));

    // Assert
    expect(triggers).toEqual(expect.arrayContaining(['push', 'pull_request']));
  });

  it('builds the repository Dockerfile', () => {
    // Arrange
    const workflow = loadWorkflow('ci.yml');

    // Act
    const builds = stepsOf(workflow).filter((step) =>
      step.uses?.startsWith('docker/build-push-action'),
    );

    // Assert
    expect(builds.map((step) => step.with?.['file'])).toEqual(
      expect.arrayContaining([expect.stringMatching(/^(\.\/)?Dockerfile$/)]),
    );
  });

  it('runs pnpm verify through docker compose run', () => {
    // Arrange
    const workflow = loadWorkflow('ci.yml');

    // Act
    const verifyRuns = runsOf(workflow).filter((run) => run.includes('pnpm verify'));

    // Assert
    expect(verifyRuns.length).toBeGreaterThan(0);
    expect(verifyRuns.every((run) => run.includes('docker compose run'))).toBe(true);
  });

  it('uploads tests/e2e/.artifacts/ when the job fails', () => {
    // Arrange
    const workflow = loadWorkflow('ci.yml');

    // Act
    const uploads = stepsOf(workflow).filter(
      (step) =>
        step.uses?.startsWith('actions/upload-artifact') === true &&
        step.if?.includes('failure()') === true &&
        pathOf(step).includes('tests/e2e/.artifacts/'),
    );

    // Assert
    expect(uploads).toHaveLength(1);
  });
});

describe('deploy workflow', () => {
  it('triggers only on pushes to main', () => {
    // Arrange
    const workflow = loadWorkflow('deploy.yml');

    // Act
    const triggers = triggersOf(workflow);
    const push = triggers['push'] as { branches?: string[] } | null | undefined;

    // Assert
    expect(Object.keys(triggers)).toEqual(['push']);
    expect(push?.branches).toEqual(['main']);
  });

  it('runs the verification and makes the build job depend on it', () => {
    // Arrange
    const workflow = loadWorkflow('deploy.yml');
    const jobs = jobsOf(workflow);

    // Act
    const verifyJobs = Object.entries(jobs).filter(([, job]) =>
      (job.steps ?? []).some((step) => step.run?.includes('pnpm verify')),
    );
    const buildJob = jobs['build'];

    // Assert
    expect(verifyJobs.map(([name]) => name)).toHaveLength(1);
    expect(buildJob).toBeDefined();
    expect(needsOf(buildJob ?? {})).toEqual(expect.arrayContaining([verifyJobs[0]?.[0] ?? '']));
  });

  it('deploys with actions/deploy-pages under pages and id-token write permissions', () => {
    // Arrange
    const workflow = loadWorkflow('deploy.yml');
    const deployJobs = Object.values(jobsOf(workflow)).filter((job) =>
      (job.steps ?? []).some((step) => step.uses?.startsWith('actions/deploy-pages')),
    );

    // Act
    const permissions = deployJobs.map((job) => permissionsOf(workflow, job));

    // Assert
    expect(deployJobs).toHaveLength(1);
    expect(permissions[0]).toMatchObject({ pages: 'write', 'id-token': 'write' });
  });

  it('enables Pages and grants build permissions when the site is not configured', () => {
    // Arrange
    const workflow = loadWorkflow('deploy.yml');
    const jobs = jobsOf(workflow);
    const buildJob = jobs['build'];
    const configureStep = (buildJob?.steps ?? []).find((step) =>
      step.uses?.startsWith('actions/configure-pages'),
    );

    // Act
    const enablement = configureStep?.with?.['enablement'];
    const permissions = permissionsOf(workflow, buildJob ?? {});

    // Assert
    expect(enablement).toBe(true);
    expect(permissions).toMatchObject({ pages: 'write', 'id-token': 'write' });
  });
});
