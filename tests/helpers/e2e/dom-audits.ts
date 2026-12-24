// DOM audits shared by the e2e assertions and their unit tests. Puppeteer serializes these
// functions into the page, so each one MUST be self-contained: no imports, no outer helpers.

// Visible interactive elements, plus checkbox labels, smaller than `minimum` CSS pixels.
// Links whose nearest block ancestor is running text (a paragraph or a list item with
// other text) are exempt.
export function findSmallTouchTargets(root: Document, minimum: number): string[] {
  const INLINE = /^(?:inline|inline-block|inline-flex|inline-grid|contents)$/;
  const isVisible = (element: Element): boolean => {
    const box = element.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && getComputedStyle(element).visibility !== 'hidden';
  };
  const blockAncestor = (element: Element): Element | null => {
    let parent = element.parentElement;
    while (parent !== null && INLINE.test(getComputedStyle(parent).display)) {
      parent = parent.parentElement;
    }
    return parent;
  };
  const isInRunningText = (link: Element): boolean => {
    const block = blockAncestor(link);
    if (block === null) {
      return false;
    }
    if (block.tagName === 'P') {
      return true;
    }
    const ownText = link.textContent.trim();
    const blockText = block.textContent.trim();
    return block.tagName === 'LI' && blockText.length > ownText.length;
  };

  const controls = [...root.querySelectorAll('a[href], button, summary, [role="button"]')].filter(
    (element) => !(element.tagName === 'A' && isInRunningText(element)),
  );
  const labels = [...root.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')].flatMap(
    (input) => [...(input.labels ?? [])],
  );
  const targets = [...new Set([...controls, ...labels])].sort((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
  );

  return targets.filter(isVisible).flatMap((element) => {
    const { width, height } = element.getBoundingClientRect();
    if (width >= minimum && height >= minimum) {
      return [];
    }
    const id = element.id === '' ? '' : `#${element.id}`;
    const text = element.textContent.replace(/\s+/g, ' ').trim().slice(0, 40);
    return [
      `${element.tagName.toLowerCase()}${id} "${text}" ${String(Math.round(width))}x${String(Math.round(height))}`,
    ];
  });
}

// Visible primary buttons, described by tag and text.
export function findVisiblePrimaryActions(root: Document): string[] {
  return [...root.querySelectorAll('.button--primary')]
    .filter((element) => {
      const box = element.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && getComputedStyle(element).visibility !== 'hidden';
    })
    .map(
      (element) =>
        `${element.tagName.toLowerCase()} "${element.textContent.replace(/\s+/g, ' ').trim()}"`,
    );
}

// Problems with the outline of a focused element: style, width (at least 3px), color
// (equal to `focusColor` in rgb() form) and a positive offset.
export function findFocusRingProblems(element: Element, focusColor: string): string[] {
  const style = getComputedStyle(element);
  const problems: string[] = [];
  if (style.outlineStyle === 'none' || style.outlineStyle === '') {
    problems.push(`outline style is "${style.outlineStyle}"`);
  }
  if (!(Number.parseFloat(style.outlineWidth) >= 3)) {
    problems.push(`outline width is "${style.outlineWidth}", expected at least 3px`);
  }
  if (style.outlineColor.replace(/\s+/g, '') !== focusColor.replace(/\s+/g, '')) {
    problems.push(`outline color is "${style.outlineColor}", expected "${focusColor}"`);
  }
  if (!(Number.parseFloat(style.outlineOffset) > 0)) {
    problems.push(`outline offset is "${style.outlineOffset}", expected a positive value`);
  }
  return problems;
}

// `#2B231D` becomes `rgb(43, 35, 29)`, the form browsers return from getComputedStyle().
export const hexToRgb = (hex: string): string => {
  const digits = hex.replace('#', '');
  const channels = [0, 2, 4].map((start) => Number.parseInt(digits.slice(start, start + 2), 16));
  return `rgb(${channels.join(', ')})`;
};
