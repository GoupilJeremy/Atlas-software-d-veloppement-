class LanguageSidebar extends HTMLElement {
  set languages(value) {
    this._languages = value || [];
    this._filter = '';
    this.render();
  }

  connectedCallback() {
    this.render();
  }

  render() {
    const langs = (this._languages || []).filter((l) =>
      l.nom.toLowerCase().includes(this._filter)
    );
    const items = langs
      .map(
        (l) => `
        <li><button class="lang${l.id === this._active ? ' active' : ''}" data-id="${l.id}">
          <span>${l.nom}</span><span class="rang">#${l.rang}</span>
        </button></li>`
      )
      .join('');

    this.innerHTML = `
      <input class="search" type="search" placeholder="Filtrer un langage…" value="${this._filter}">
      <ul>${items}</ul>
    `;

    this.querySelector('.search').addEventListener('input', (e) => {
      this._filter = e.target.value.trim().toLowerCase();
      this.render();
      this.querySelector('.search').focus();
    });

    this.querySelectorAll('button.lang').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._active = btn.dataset.id;
        this.dispatchEvent(new CustomEvent('select-language', { detail: btn.dataset.id, bubbles: true }));
        this.render();
      });
    });
  }
}

customElements.define('language-sidebar', LanguageSidebar);
