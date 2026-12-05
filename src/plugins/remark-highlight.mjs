/**
 * Turns `==highlighted text==` into `<mark>highlighted text</mark>`.
 *
 * Markdown has no syntax for highlighted text, but writing raw `<mark>` tags in
 * prose is noisy. This walks text nodes and splits them on `==...==` pairs,
 * leaving the rest of the tree untouched.
 *
 * Runs on text nodes only, so `==` inside inline code, code fences, or math is
 * never touched — those are different node types.
 */
export default function remarkHighlight() {
  const PATTERN = /==(?=\S)([\s\S]*?\S)==/g;

  return (tree) => {
    visit(tree, 'text');
  };

  function visit(node, type) {
    if (!node.children) return;

    let changed = false;
    const next = [];

    for (const child of node.children) {
      if (child.type === type) {
        const split = splitNode(child);
        if (split) {
          next.push(...split);
          changed = true;
          continue;
        }
      } else {
        visit(child, type);
      }
      next.push(child);
    }

    if (changed) node.children = next;
  }

  function splitNode(node) {
    const value = node.value;
    PATTERN.lastIndex = 0;
    if (!PATTERN.test(value)) return null;
    PATTERN.lastIndex = 0;

    const out = [];
    let cursor = 0;
    let match;

    while ((match = PATTERN.exec(value)) !== null) {
      if (match.index > cursor) {
        out.push({ type: 'text', value: value.slice(cursor, match.index) });
      }
      out.push({
        type: 'mark',
        data: { hName: 'mark' },
        children: [{ type: 'text', value: match[1] }],
      });
      cursor = match.index + match[0].length;
    }

    if (cursor < value.length) {
      out.push({ type: 'text', value: value.slice(cursor) });
    }

    return out;
  }
}
