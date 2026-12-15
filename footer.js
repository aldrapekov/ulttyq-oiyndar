/**
 * Shared localized copyright footer synchronization (KZ / RU / EN) across all platform pages.
 */
(function (global) {
    'use strict';

    const FOOTER_I18N = {
        kk: {
            copy: '© 2026 Алдрапеков Альбек Муратович. Барлық құқықтар қорғалған.'
        },
        ru: {
            copy: '© 2026 Алдрапеков Альбек Муратович. Все права защищены.'
        },
        en: {
            copy: '© 2026 Albek Aldrapekov. All Rights Reserved.'
        }
    };

    function normalizeLang(raw) {
        const val = String(raw || '').trim().toLowerCase();
        if (val === 'kz' || val === 'kk') return 'kk';
        if (val === 'en') return 'en';
        return 'ru';
    }

    function getCurrentLang() {
        return normalizeLang(
            localStorage.getItem('siteLanguage') ||
            localStorage.getItem('gameLang') ||
            'ru'
        );
    }

    function applyFooterLang(langOverride) {
        const lang = langOverride ? normalizeLang(langOverride) : getCurrentLang();
        const dict = FOOTER_I18N[lang] || FOOTER_I18N.ru;
        document.querySelectorAll('.site-footer [data-footer-i18n]').forEach((el) => {
            const key = el.getAttribute('data-footer-i18n');
            if (dict[key]) {
                el.textContent = dict[key];
            }
        });
    }

    function bindFooterSync() {
        applyFooterLang();
        document.querySelectorAll('.main-lang-switcher button').forEach((btn) => {
            if (!btn.dataset.footerBound) {
                btn.dataset.footerBound = '1';
                btn.addEventListener('click', () => {
                    const txt = (btn.textContent || '').trim().toLowerCase();
                    setTimeout(() => applyFooterLang(txt === 'kz' ? 'kk' : txt), 0);
                });
            }
        });
    }

    global.updateSiteFooterLang = applyFooterLang;

    document.addEventListener('DOMContentLoaded', bindFooterSync);
    global.addEventListener('storage', (e) => {
        if (e.key === 'siteLanguage' || e.key === 'gameLang') {
            applyFooterLang();
        }
    });
})(window);
