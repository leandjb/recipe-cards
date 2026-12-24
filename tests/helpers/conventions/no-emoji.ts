import { readTrackedTextFiles } from './repository';
import { violationsPerLine, type LineViolation } from './violation';

const EMOJI = /\p{Extended_Pictographic}/u;

export const checkNoEmoji = (file: string, content: string): LineViolation[] =>
  file.startsWith('src/')
    ? violationsPerLine(file, content.split('\n'), (line) => {
        const match = EMOJI.exec(line);
        return match === null
          ? undefined
          : `emoji "${match[0]}"; use an icon from src/assets/icons/`;
      })
    : [];

export const checkRepositoryNoEmoji = (root: string): LineViolation[] =>
  readTrackedTextFiles(root, 'src/').flatMap(({ file, content }) => checkNoEmoji(file, content));
