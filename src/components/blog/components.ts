import Box from './Box.astro';
import Figure from './Figure.astro';
import Row from './Row.astro';
import Formula from './Formula.astro';
import Video from './Video.astro';
import MarkdownImage from './MarkdownImage.astro';
import H2 from './H2.astro';
import H3 from './H3.astro';

/**
 * Handed to `<Content components={blogComponents} />`, which is what lets a
 * post write `<Box>` or `<Figure>` with **no import lines in its frontmatter**
 * — MDX resolves any component it can't see in scope from this map.
 *
 * The lowercase keys override the HTML that markdown itself generates.
 */
export const blogComponents = {
  // Opt-in components, available in every post by name.
  Box,
  Figure,
  Row,
  Formula,
  Video,

  // Automatic upgrades to plain markdown.
  img: MarkdownImage,
  h2: H2,
  h3: H3,
};
