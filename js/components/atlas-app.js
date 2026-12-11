import './language-sidebar.js';
import './language-panel.js';

class AtlasApp extends HTMLElement {
  async connectedCallback() {
    this.innerHTML = `
      <header class="app-header">
        <h1>Atlas Web</h1>
        <p>LLM wiki &amp; second brain — top 20 des langages (MVP)</p>
      </header>
      <div class="layout">
        <language-sidebar></language-sidebar>
        <main><language-panel></language-panel></main>
      </div>
    `;

    const sidebar = this.querySelector('language-sidebar');
    const panel = this.querySelector('language-panel');

    const index = await (await fetch('data/index.json')).json();
    sidebar.languages = index.langages;

    sidebar.addEventListener('select-language', async (e) => {
      const res = await fetch(`data/languages/${e.detail}.json`);
      panel.language = await res.json();
    });

    if (index.langages.length > 0) {
      sidebar.dispatchEvent(new CustomEvent('select-language', {
        detail: index.langages[0].id,
        bubbles: true,
      }));
    }
  }
}

customElements.define('atlas-app', AtlasApp);
