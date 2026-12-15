/**
 * DialogueView — Retro CRT Terminal with animated pixel-art robot mascot (BIT-9),
 * typewriter text animation with robotic voice blips, and pagination ("Continuar ▶").
 */
export class DialogueView {
  /**
   * @param {HTMLElement} rootEl
   * @param {import('../core/EventBus.js').EventBus} eventBus
   * @param {import('../core/I18nService.js').I18nService} i18n
   * @param {import('../core/AssetProvider.js').AssetProvider} assetProvider
   */
  constructor(rootEl, eventBus, i18n, assetProvider) {
    this._root = rootEl;
    this._eventBus = eventBus;
    this._i18n = i18n;
    this._assets = assetProvider;

    this._pages = [];
    this._pageIndex = 0;
    this._typedLength = 0;
    this._isTyping = false;
    this._timerId = null;

    this._bindEvents();
    this._renderShell();
  }

  _bindEvents() {
    this._eventBus.on('dialogue:show', ({ pages }) => {
      this.setPages(pages);
    });

    this._eventBus.on('dialogue:say', ({ text, mood = 'talk', tone = 'normal' }) => {
      this.setPages([{ text, mood, tone }]);
    });

    this._eventBus.on('i18n:changed', () => {
      if (this._pages.length > 0) {
        this._renderCurrentPage(true);
      }
    });
  }

  _renderShell() {
    this._root.innerHTML = `
      <div class="crt-terminal" role="status" aria-live="polite">
        <div class="crt-mascot">
          <div class="crt-mascot__frame"></div>
          <span class="crt-mascot__name">BIT-9</span>
        </div>
        <div class="crt-body">
          <div class="crt-text"></div>
          <div class="crt-footer">
            <span class="crt-pager"></span>
            <button type="button" class="crt-next-btn is-hidden"></button>
          </div>
        </div>
      </div>
    `;

    const terminal = this._root.querySelector('.crt-terminal');
    terminal?.addEventListener('click', (e) => {
      if (e.target.closest('.crt-next-btn')) return;
      this._handleAdvance();
    });

    const nextBtn = this._root.querySelector('.crt-next-btn');
    nextBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this._handleAdvance();
    });
  }

  /**
   * Queue one or more paginated messages for BIT-9.
   * @param {Array<{ text: string|object, mood?: string, tone?: 'normal'|'alert'|'hint' }>} pages
   */
  setPages(pages) {
    this._stopTyping();
    this._pages = Array.isArray(pages) && pages.length > 0 ? pages : [];
    this._pageIndex = 0;
    if (this._pages.length > 0) {
      this._startTypingPage();
    }
  }

  _resolveText(page) {
    return typeof page.text === 'string' ? page.text : this._i18n.t(page.text);
  }

  _startTypingPage() {
    this._stopTyping();
    const page = this._pages[this._pageIndex];
    if (!page) return;

    const fullText = this._resolveText(page);
    this._typedLength = 0;
    this._isTyping = true;
    this._renderCurrentPage(false);

    this._timerId = window.setInterval(() => {
      this._typedLength = Math.min(fullText.length, this._typedLength + 2);
      if (this._typedLength % 4 === 0) {
        this._eventBus.emit('audio:voice', { mood: page.mood || 'talk' });
      }
      if (this._typedLength >= fullText.length) {
        this._stopTyping();
        this._isTyping = false;
      }
      this._renderCurrentPage(false);
    }, 22);
  }

  _stopTyping() {
    if (this._timerId !== null) {
      window.clearInterval(this._timerId);
      this._timerId = null;
    }
  }

  _handleAdvance() {
    const page = this._pages[this._pageIndex];
    if (!page) return;

    // First click finishes typewriter instantly
    if (this._isTyping) {
      this._stopTyping();
      this._isTyping = false;
      this._typedLength = this._resolveText(page).length;
      this._renderCurrentPage(true);
      return;
    }

    // Advance to next page if available
    if (this._pageIndex < this._pages.length - 1) {
      this._eventBus.emit('audio:sfx', { id: 'click' });
      this._pageIndex += 1;
      this._startTypingPage();
    }
  }

  _renderCurrentPage(instant) {
    const page = this._pages[this._pageIndex];
    if (!page) return;

    const fullText = this._resolveText(page);
    if (instant) {
      this._typedLength = fullText.length;
    }

    const visibleText = fullText.slice(0, this._typedLength);
    const hasMorePages = this._pageIndex < this._pages.length - 1;
    const mood = this._isTyping ? (page.mood === 'alert' ? 'alert' : 'talk') : (page.mood || 'idle');

    const mascotEl = this._root.querySelector('.crt-mascot');
    const mascotFrame = this._root.querySelector('.crt-mascot__frame');
    const textEl = this._root.querySelector('.crt-text');
    const pagerEl = this._root.querySelector('.crt-pager');
    const nextBtn = this._root.querySelector('.crt-next-btn');

    if (mascotEl) {
      mascotEl.classList.toggle('is-talking', this._isTyping);
    }
    if (mascotFrame) {
      mascotFrame.innerHTML = this._assets.renderRobot(mood);
    }
    if (textEl) {
      textEl.textContent = visibleText;
      textEl.className = 'crt-text';
      if (page.tone === 'alert') textEl.classList.add('crt-text--alert');
      else if (page.tone === 'hint') textEl.classList.add('crt-text--hint');
    }
    if (pagerEl) {
      pagerEl.textContent =
        this._pages.length > 1
          ? this._i18n.t('dialogue.page', {
              cur: this._pageIndex + 1,
              total: this._pages.length,
            })
          : '';
    }
    if (nextBtn) {
      nextBtn.textContent = this._i18n.t('dialogue.continue');
      nextBtn.classList.toggle('is-hidden', !hasMorePages);
    }
  }
}
