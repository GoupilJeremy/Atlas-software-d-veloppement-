import { renderMarkdown } from '../lib/markdown.js';

const PILIERS = ['langages', 'craft', 'patterns', 'methodologies'];

class WikiCard extends HTMLElement {
  set card(value) {
    this._card = value;
    this.render();
  }

  render() {
    const c = this._card;
    if (!c) return;
    const pilier = PILIERS.includes(c.pilier) ? c.pilier : 'langages';
    const tags = (c.tags || []).map((t) => `<span class="tag">${t}</span>`).join('');
    const levier = c.levier_automatisation || '';
    const ressources = (c.ressources_reutilisables || []).join(', ');
    this.innerHTML = `
      <span class="badge ${pilier}">${pilier}</span>
      <h3>${c.titre}</h3>
      <p class="resume">${c.resume || ''}</p>
      <div class="contenu">${renderMarkdown(c.contenu || '')}</div>
      <div class="card-footer">
        <div>impact_tokens : ${c.impact_tokens || 'faible'}${levier ? ` · levier : ${levier}` : ''}</div>
        ${ressources ? `<div>ressources : ${ressources}</div>` : ''}
        <div class="tags">${tags}</div>
      </div>
    `;
  }
}

customElements.define('wiki-card', WikiCard);
