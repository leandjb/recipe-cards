// Minimal strict XML parser for small hand-authored files such as SVG icons.
// It rejects malformed tags, duplicate attributes, unbalanced nesting and stray text.
export interface XmlElement {
  readonly name: string;
  readonly attributes: Readonly<Record<string, string>>;
  readonly children: XmlElement[];
  text: string;
}

const NAME = '[A-Za-z_][\\w:.-]*';
const TAG = new RegExp(`^<(/?)(${NAME})((?:\\s+${NAME}\\s*=\\s*(?:"[^"<]*"|'[^'<]*'))*)\\s*(/?)>$`);
const ATTRIBUTE = new RegExp(`(${NAME})\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'g');
const PROLOG = /^\s*<\?xml[^?]*\?>/;
const COMMENT = /<!--[\s\S]*?-->/g;

const parseAttributes = (source: string): Record<string, string> => {
  const attributes: Record<string, string> = {};
  for (const match of source.matchAll(ATTRIBUTE)) {
    const name = match[1] ?? '';
    if (name in attributes) {
      throw new Error(`Duplicate attribute "${name}"`);
    }
    attributes[name] = match[2] ?? match[3] ?? '';
  }
  return attributes;
};

export function parseXml(source: string): XmlElement {
  const text = source.replace(PROLOG, '').replace(COMMENT, '');
  const stack: XmlElement[] = [];
  let root: XmlElement | undefined;
  let position = 0;

  for (const match of text.matchAll(/<[^>]*>/g)) {
    const between = text.slice(position, match.index);
    if (between.includes('>')) {
      throw new Error('Stray ">" outside a tag');
    }
    const parent = stack.at(-1);
    if (parent === undefined && between.trim() !== '') {
      throw new Error('Text outside the root element');
    }
    if (parent !== undefined) {
      parent.text += between;
    }
    position = match.index + match[0].length;

    const tag = TAG.exec(match[0]);
    if (tag === null) {
      throw new Error(`Malformed tag ${match[0]}`);
    }
    const [, closing, name = '', attributeSource = '', selfClosing] = tag;
    if (closing === '/') {
      if (attributeSource.trim() !== '' || selfClosing === '/') {
        throw new Error(`Malformed closing tag ${match[0]}`);
      }
      const open = stack.pop();
      if (open?.name !== name) {
        throw new Error(`Unexpected closing tag </${name}>`);
      }
      continue;
    }

    const element: XmlElement = {
      name,
      attributes: parseAttributes(attributeSource),
      children: [],
      text: '',
    };
    if (parent === undefined) {
      if (root !== undefined) {
        throw new Error('More than one root element');
      }
      root = element;
    } else {
      parent.children.push(element);
    }
    if (selfClosing !== '/') {
      stack.push(element);
    }
  }

  const trailing = text.slice(position);
  if (stack.length > 0) {
    throw new Error(`Unclosed element <${stack.at(-1)?.name ?? ''}>`);
  }
  if (root === undefined || trailing.trim() !== '' || trailing.includes('<')) {
    throw new Error('Missing root element or trailing content');
  }
  return root;
}

// Every element of the tree, depth first, starting with the root.
export const allElements = (root: XmlElement): XmlElement[] => [
  root,
  ...root.children.flatMap(allElements),
];
