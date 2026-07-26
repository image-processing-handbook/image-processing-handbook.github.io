export const site = {
  title: 'Image Processing Handbook',
  shortTitle: 'IP Handbook',
  /**
   * Appended to the site name on the home page only. Interior pages carry
   * their own title, so the home page is the one that has to state the topic.
   */
  tagline: 'Digital image processing reference',
  /**
   * Used as the default meta description and the og:description. Kept under
   * 160 characters so search results do not truncate it mid-sentence.
   */
  description:
    'A working reference for digital image processing: sampling, colour spaces, convolution, geometry, frequency analysis, compression and GPU pipelines.',
  /** Canonical origin. Must match the deployed URL for canonicals to work. */
  url: 'https://image-processing-handbook.github.io',
  repo: 'https://github.com/image-processing-handbook/image-processing-handbook.github.io',
  locale: 'en_GB',
  lang: 'en',
  /** Static social card, 1200 by 630. */
  ogImage: '/og-image.png',
  ogImageAlt:
    'Image Processing Handbook. A three by three window highlighted over a grid of pixels.',
} as const;

export type Site = typeof site;
