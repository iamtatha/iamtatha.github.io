/**
 * Lifts a standalone image out of the paragraph markdown wraps it in.
 *
 * `![alt](src 'caption')` on its own line normally compiles to
 * `<p><img></p>`. Since the blog renders captioned images as a `<figure>`,
 * that would nest a block element inside a paragraph — invalid HTML, which
 * browsers "fix" by splitting the paragraph and leaving an empty one behind.
 *
 * A paragraph holding nothing but images (and whitespace) is replaced by those
 * images directly. Paragraphs with an image *and* text are left alone, since
 * there the image really is inline.
 */
export default function remarkUnwrapImages() {
  return (tree) => {
    walk(tree);
  };

  function walk(node) {
    if (!node.children) return;

    const next = [];
    let changed = false;

    for (const child of node.children) {
      if (child.type === 'paragraph' && isImageOnly(child)) {
        next.push(...child.children.filter((c) => c.type !== 'text'));
        changed = true;
        continue;
      }

      walk(child);
      next.push(child);
    }

    if (changed) node.children = next;
  }

  function isImageOnly(paragraph) {
    let images = 0;

    for (const child of paragraph.children) {
      if (child.type === 'image') {
        images += 1;
      } else if (child.type === 'text') {
        // Whitespace between images is fine; any real text is not.
        if (child.value.trim() !== '') return false;
      } else {
        return false;
      }
    }

    return images > 0;
  }
}
