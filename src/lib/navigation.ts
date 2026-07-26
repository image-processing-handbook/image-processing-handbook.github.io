import { getCollection, render } from 'astro:content';

export interface NavItem {
  label: string;
  href: string;
  summary?: string;
}

export interface NavGroup {
  ordinal: string;
  label: string;
  /** Groups that map onto a single page link here. The "00" group does not. */
  href?: string;
  summary: string;
  items: NavItem[];
}

/** Label and blurb for the group that collects the non-module pages. */
const INTRO_GROUP = {
  label: 'Getting Started',
  summary:
    'How the handbook is organised, the notation it uses, and the environment assumed by the code samples.',
};

/**
 * Routes carry a trailing slash throughout.
 *
 * GitHub Pages serves `/docs/x/index.html` and answers `/docs/x` with a
 * redirect. Linking to the slashless form would send every visitor and every
 * crawler through an extra hop, and would make canonicals point at redirects.
 */
export const docsPath = (id: string) => `/docs/${id}/`;

/** Compares two routes ignoring a trailing slash difference. */
export const samePath = (a: string, b: string) =>
  a.replace(/\/+$/, '') === b.replace(/\/+$/, '');

let cache: {
  groups: NavGroup[];
  pages: NavItem[];
  modules: NavGroup[];
  searchIndex: {
    title: string;
    href: string;
    section: string;
    summary: string;
  }[];
} | null = null;

/**
 * Builds the navigation tree from the content collection.
 *
 * Module sub-entries come from the rendered level two headings, so the sidebar
 * cannot drift out of sync with the prose. The result is memoised because every
 * page in the site asks for it.
 */
export async function getNavigation() {
  if (cache) return cache;

  const entries = (await getCollection('docs', ({ data }) => !data.draft)).sort(
    (a, b) => a.data.order - b.data.order,
  );

  const groups: NavGroup[] = [];
  const pages: NavItem[] = [];

  for (const entry of entries) {
    const href = docsPath(entry.id);
    pages.push({ label: entry.data.title, href });

    if (entry.data.ordinal === '00') {
      let group = groups.find((candidate) => candidate.ordinal === '00');
      if (!group) {
        group = { ordinal: '00', ...INTRO_GROUP, items: [] };
        groups.push(group);
      }
      group.items.push({
        label: entry.data.title,
        href,
        summary: entry.data.summary ?? entry.data.description,
      });
      continue;
    }

    const { headings } = await render(entry);
    groups.push({
      ordinal: entry.data.ordinal,
      label: entry.data.title,
      href,
      summary: entry.data.summary ?? entry.data.description,
      items: headings
        .filter((heading) => heading.depth === 2)
        .map((heading) => ({
          label: heading.text,
          href: `${href}#${heading.slug}`,
        })),
    });
  }

  const searchIndex = groups.flatMap((group) => [
    ...(group.href
      ? [
          {
            title: group.label,
            href: group.href,
            section: `Module ${group.ordinal}`,
            summary: group.summary,
          },
        ]
      : []),
    ...group.items
      .filter((item) => item.href !== group.href)
      .map((item) => ({
        title: item.label,
        href: item.href,
        section: group.label,
        summary: item.summary ?? '',
      })),
  ]);

  cache = {
    groups,
    pages,
    modules: groups.filter((group) => group.ordinal !== '00'),
    searchIndex,
  };

  return cache;
}

/** Previous and next page for the pager, in reading order. */
export async function getPager(pathname: string) {
  const { pages } = await getNavigation();
  const index = pages.findIndex((page) => samePath(page.href, pathname));
  return {
    prev: index > 0 ? pages[index - 1] : undefined,
    next: index >= 0 && index < pages.length - 1 ? pages[index + 1] : undefined,
  };
}
