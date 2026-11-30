// Markdown → the page, for writing. Two kinds of gap, both shown in place in the preview, and
// src/lib/launch.ts refuses to build the live site while any are left:
// - a paragraph that starts with "[Sean:" is a note to myself about what's still to write: a dashed "To write" box.
// - a paragraph that starts with "[Diagram:", "[Screenshot:", "[Video:", "[Photo:" or "[Chart:" is a visual still to
//   make: an empty 16:9 frame across the text and the margin, labelled with its kind, saying what it has to show.
//   Replace the paragraph with a <figure> once the real thing exists.
const walk = (node, f) => { f(node); (node.children || []).forEach((c) => walk(c, f)); };
const first = (node) => (node.type === 'text' ? node.value : node.children?.length ? first(node.children[0]) : '');
export const SLOT = /^\s*\[(Diagram|Screenshot|Video|Photo|Chart):\s*/;

export default function todo() {
  return (tree) => walk(tree, (node) => {
    if (node.type !== 'element' || node.tagName !== 'p') return;
    const t = first(node), m = t.match(SLOT);
    if (m) {
      // drop the "[Kind: " and the closing "]": the kind becomes the label, the rest is the brief
      let a = node; while (a.children?.length && a.type !== 'text') a = a.children[0];
      a.value = a.value.replace(SLOT, '');
      let z = node; while (z.children?.length && z.type !== 'text') z = z.children[z.children.length - 1];
      if (z.type === 'text') z.value = z.value.replace(/\]\s*$/, '');
      node.properties = { ...node.properties, className: ['slot'], 'data-kind': m[1] };
    } else if (/^\s*\[Sean:/.test(t)) node.properties = { ...node.properties, className: ['todo'] };
  });
}
