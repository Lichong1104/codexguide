/**
 * Remark plugin to convert VuePress-style container syntax
 *   ::: tip Title
 *   content
 *   :::
 * into neobrutalism-styled HTML divs.
 *
 * Handles both single-paragraph containers (no blank lines inside)
 * and multi-paragraph containers.
 */
export function remarkCallouts() {
  return (tree) => {
    console.log('[remarkCallouts] called with children:', tree.children?.length);
    const children = tree.children || [];
    const newChildren = [];
    let i = 0;

    while (i < children.length) {
      const node = children[i];

      if (node.type === 'paragraph') {
        const firstText = getFirstText(node);
        const lastText = getLastText(node);
        const startMatch = firstText.match(/^:::\s*(tip|warning|info|danger|details)(?:\s+(.*))?\r?\n/);
        const endMatch = lastText.match(/\r?\n:::\s*$/);

        if (startMatch) {
          const type = startMatch[1];
          const title = (startMatch[2] || '').trim() || defaultTitle(type);

          if (endMatch) {
            const contentNodes = extractSingleParagraphContent(node, startMatch[0], endMatch[0]);
            newChildren.push({
              type: 'html',
              value: `\n<div class="neo-callout neo-callout-${type}">\n<div class="neo-callout-title">${escapeHtml(title)}</div>\n<div class="neo-callout-content">\n`,
            });
            newChildren.push(...contentNodes);
            newChildren.push({
              type: 'html',
              value: '\n</div></div>\n',
            });
            i++;
            continue;
          } else {
            const collected = [];
            const firstParaWithoutStart = removeStartMarker(node, startMatch[0]);
            if (firstParaWithoutStart) collected.push(firstParaWithoutStart);

            let j = i + 1;
            while (j < children.length) {
              const inner = children[j];
              const innerLastText = getLastText(inner);
              if (inner.type === 'paragraph' && /\r?\n:::\s*$/.test(innerLastText)) {
                const innerWithoutEnd = removeEndMarker(inner, /\r?\n:::\s*$/);
                if (innerWithoutEnd) collected.push(innerWithoutEnd);
                j++;
                break;
              }
              collected.push(inner);
              j++;
            }

            newChildren.push({
              type: 'html',
              value: `\n<div class="neo-callout neo-callout-${type}">\n<div class="neo-callout-title">${escapeHtml(title)}</div>\n<div class="neo-callout-content">\n`,
            });
            newChildren.push(...collected);
            newChildren.push({
              type: 'html',
              value: '\n</div></div>\n',
            });

            i = j;
            continue;
          }
        }
      }

      newChildren.push(node);
      i++;
    }

    tree.children = newChildren;
  };
}

function getFirstText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value || '';
  if (Array.isArray(node.children) && node.children.length > 0) {
    return getFirstText(node.children[0]);
  }
  return '';
}

function getLastText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value || '';
  if (Array.isArray(node.children) && node.children.length > 0) {
    return getLastText(node.children[node.children.length - 1]);
  }
  return '';
}

function extractSingleParagraphContent(node, startMarker, endMarker) {
  const cloned = JSON.parse(JSON.stringify(node));
  const children = cloned.children || [];

  if (children.length > 0 && children[0].type === 'text') {
    const idx = children[0].value.indexOf(startMarker);
    if (idx !== -1) {
      children[0].value = children[0].value.slice(idx + startMarker.length);
    }
  }

  const lastIdx = children.length - 1;
  if (lastIdx >= 0 && children[lastIdx].type === 'text') {
    const idx = children[lastIdx].value.lastIndexOf(endMarker);
    if (idx !== -1) {
      children[lastIdx].value = children[lastIdx].value.slice(0, idx);
    }
  }

  while (children.length > 0 && children[0].type === 'text' && !children[0].value) {
    children.shift();
  }
  while (children.length > 0 && children[children.length - 1].type === 'text' && !children[children.length - 1].value) {
    children.pop();
  }

  return children;
}

function removeStartMarker(node, startMarker) {
  const cloned = JSON.parse(JSON.stringify(node));
  if (cloned.children?.length > 0 && cloned.children[0].type === 'text') {
    const idx = cloned.children[0].value.indexOf(startMarker);
    if (idx !== -1) {
      cloned.children[0].value = cloned.children[0].value.slice(idx + startMarker.length);
    }
  }
  while (cloned.children?.length > 0 && cloned.children[0].type === 'text' && !cloned.children[0].value) {
    cloned.children.shift();
  }
  return cloned.children?.length > 0 ? cloned : null;
}

function removeEndMarker(node, endRegex) {
  const cloned = JSON.parse(JSON.stringify(node));
  if (cloned.children?.length > 0) {
    const lastIdx = cloned.children.length - 1;
    if (cloned.children[lastIdx].type === 'text') {
      const match = cloned.children[lastIdx].value.match(endRegex);
      if (match) {
        cloned.children[lastIdx].value = cloned.children[lastIdx].value.slice(0, match.index);
      }
    }
  }
  while (cloned.children?.length > 0 && cloned.children[cloned.children.length - 1].type === 'text' && !cloned.children[cloned.children.length - 1].value) {
    cloned.children.pop();
  }
  return cloned.children?.length > 0 ? cloned : null;
}

function defaultTitle(type) {
  switch (type) {
    case 'tip':
      return '提示';
    case 'warning':
      return '注意';
    case 'info':
      return '说明';
    case 'danger':
      return '警告';
    case 'details':
      return '详情';
    default:
      return type;
  }
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
