import { readTrackedTextFiles } from './repository';
import { violationsPerLine, type LineViolation } from './violation';

// The accent is reserved for the primary button, the lower third and the brand name.
const ALLOWED = [
  'src/components/ui/Button.astro',
  'src/components/ui/LowerThird.astro',
  'src/components/brand/BrandHeader.astro',
  'src/components/ui/DesignTokens.astro',
  'src/lib/design/tokens.ts',
  'src/lib/design/css-variables.ts',
];

const ACCENT = /--color-accent(?![\w-])/;

export const checkAccentUsage = (file: string, content: string): LineViolation[] =>
  ALLOWED.includes(file)
    ? []
    : violationsPerLine(file, content.split('\n'), (line) =>
        ACCENT.test(line)
          ? 'the accent color is reserved for the primary button, the lower third and the brand name'
          : undefined,
      );

export const checkRepositoryAccentUsage = (root: string): LineViolation[] =>
  readTrackedTextFiles(root, 'src/').flatMap(({ file, content }) =>
    checkAccentUsage(file, content),
  );
