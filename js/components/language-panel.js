import './wiki-card.js';

class LanguagePanel extends HTMLElement {
  set language(value) {
    this._language = value;
    this.render();
  }

  render() {
    const lang = this._language;
    if (!lang) {
      this.innerHTML = '<p class="empty">Sélectionne un langage dans la liste pour consulter son wiki.</p>';
      return;
    }

    const cards = (lang.cards || [])
      .map((c) => `<wiki-card></wiki-card>`)
      .join('');

    this.innerHTML = `
      <div class="lang-header">
        <h2>${lang.nom}</h2>
        <span class="rang-badge">Top 20 · #${lang.rang}</span>
      </div>
      <p class="lang-meta">
        Paradigmes : ${lang.paradigmes.join(', ')} · Typage : ${lang.typage} · Écosystème : ${lang.ecosysteme}
      </p>
      <div class="export-bar">
        <button id="copy">Copier le contexte LLM</button>
        <button id="download">Télécharger .md</button>
      </div>
      <div class="cards">${cards}</div>
    `;

    this.querySelectorAll('wiki-card').forEach((el, i) => {
      el.card = lang.cards[i];
    });

    this.querySelector('#copy').addEventListener('click', async (e) => {
      const md = buildContextMarkdown(lang);
      try {
        await navigator.clipboard.writeText(md);
        e.target.textContent = 'Copié ✓';
        e.target.classList.add('copie-ok');
      } catch {
        e.target.textContent = 'Copie impossible (presse-papiers bloqué)';
      }
      setTimeout(() => {
        e.target.textContent = 'Copier le contexte LLM';
        e.target.classList.remove('copie-ok');
      }, 2000);
    });

    this.querySelector('#download').addEventListener('click', () => {
      const blob = new Blob([buildContextMarkdown(lang)], { type: 'text/markdown' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `atlas-${lang.id}.md`;
      a.click();
      URL.revokeObjectURL(a.href);
    });
  }
}

export function buildContextMarkdown(lang) {
  const lines = [
    `# ${lang.nom} — contexte Atlas (LLM wiki)`,
    ``,
    `Paradigmes : ${lang.paradigmes.join(', ')}`,
    `Typage : ${lang.typage}`,
    `Écosystème : ${lang.ecosysteme}`,
    ``,
  ];
  for (const c of lang.cards || []) {
    lines.push(`## [${c.pilier}] ${c.titre}`, ``, c.contenu || '', ``);
  }
  return lines.join('\n');
}

customElements.define('language-panel', LanguagePanel);
