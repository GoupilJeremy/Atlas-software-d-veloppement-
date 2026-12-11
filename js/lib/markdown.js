export function renderMarkdown(md) {
  const esc = (s) => s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const inline = (s) => esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');

  const lines = md.split('\n');
  const html = [];
  let inList = false;

  const closeList = () => {
    if (inList) { html.push('</ul>'); inList = false; }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === '') { closeList(); continue; }
    if (trimmed.startsWith('### ')) { closeList(); html.push(`<h4>${inline(trimmed.slice(4))}</h4>`); continue; }
    if (trimmed.startsWith('## ')) { closeList(); html.push(`<h4>${inline(trimmed.slice(3))}</h4>`); continue; }
    if (trimmed.startsWith('# ')) { closeList(); html.push(`<h4>${inline(trimmed.slice(2))}</h4>`); continue; }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      if (!inList) { html.push('<ul>'); inList = true; }
      html.push(`<li>${inline(trimmed.slice(2))}</li>`);
      continue;
    }
    closeList();
    html.push(`<p>${inline(trimmed)}</p>`);
  }
  closeList();
  return html.join('\n');
}
