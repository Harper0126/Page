import { Marked, type Tokens } from 'marked';

export interface RenderedHeading {
  depth: number;
  slug: string;
  text: string;
}

export interface RenderedMarkdown {
  html: string;
  headings: RenderedHeading[];
}

function slugifyHeading(raw: string, used: Map<string, number>): string {
  const base = raw
    .trim()
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'section';

  const count = used.get(base) ?? 0;
  used.set(base, count + 1);
  return count === 0 ? base : `${base}-${count}`;
}

export function renderMarkdown(source: string): RenderedMarkdown {
  const headings: RenderedHeading[] = [];
  const used = new Map<string, number>();

  const instance = new Marked({
    gfm: true,
    breaks: true,
    renderer: {
      heading(token: Tokens.Heading): string {
        const inner = this.parser.parseInline(token.tokens);
        const plain = token.text.replace(/<[^>]+>/g, '').trim();
        const slug = slugifyHeading(plain, used);
        if (token.depth === 2 || token.depth === 3) {
          headings.push({ depth: token.depth, slug, text: plain });
        }
        return `<h${token.depth} id="${slug}">${inner}</h${token.depth}>\n`;
      },
      image(token: Tokens.Image): string {
        const src = escapeAttr(token.href || '');
        const alt = escapeAttr(token.text || '');
        const title = token.title ? ` title="${escapeAttr(token.title)}"` : '';
        return `<img src="${src}" alt="${alt}"${title} loading="lazy" />`;
      },
    },
  });

  const html = instance.parse(source || '') as string;
  return { html, headings };
}

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
