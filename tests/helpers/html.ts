// Small lookups over rendered HTML strings. Regex is enough for the markup Astro generates.
export type Attributes = Readonly<Record<string, string>>;

const ATTRIBUTE = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;

const parseAttributes = (source: string): Attributes => {
  const attributes: Record<string, string> = {};
  for (const match of source.matchAll(ATTRIBUTE)) {
    attributes[match[1] ?? ''] = match[2] ?? match[3] ?? match[4] ?? '';
  }
  return attributes;
};

// Attributes of every opening tag with the given name, in document order.
export const tagsOf = (html: string, name: string): Attributes[] =>
  [...html.matchAll(new RegExp(`<${name}(?=[\\s/>])([^>]*)>`, 'gi'))].map((match) =>
    parseAttributes((match[1] ?? '').replace(/\/$/, '')),
  );

// Attributes of the tags whose attributes include every given name and value.
export const tagsWhere = (html: string, name: string, where: Attributes): Attributes[] =>
  tagsOf(html, name).filter((attributes) =>
    Object.entries(where).every(([key, value]) => attributes[key] === value),
  );

// The `content` of the meta tag identified by a `name` or `property` attribute.
export const metaContent = (html: string, key: 'name' | 'property', value: string): string[] =>
  tagsWhere(html, 'meta', { [key]: value }).map((attributes) => attributes['content'] ?? '');

// Text inside the first element with the given tag name, without nested tags.
export const textOf = (html: string, name: string): string | undefined => {
  const match = new RegExp(`<${name}(?=[\\s>])[^>]*>([\\s\\S]*?)</${name}>`, 'i').exec(html);
  return match?.[1]?.replace(/<[^>]*>/g, '').trim();
};
