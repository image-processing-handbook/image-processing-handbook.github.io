/**
 * Heading extracted from rendered content.
 *
 * Matches Astro's `MarkdownHeading`, so the array returned by `render()` can be
 * passed straight into the table of contents.
 */
export interface Heading {
  depth: number;
  slug: string;
  text: string;
}
