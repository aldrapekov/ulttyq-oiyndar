/**
 * Shared collapsible accordion logic and active route highlighting for .sidebar across all pages.
 */
(function (global) {
    'use strict';

    function resolveCurrentTarget() {
        const path = (global.location.pathname || '').split('/').pop().toLowerCase() || 'index.html';
        const params = new URLSearchParams(global.location.search || '');
        const game = (params.get('game') || '').toLowerCase();

        if (path === 'menu.html' && game) {
            return `menu.html?game=${game}`;
        }
        const gamePages = ['arkan', 'baige', 'asyk', 'kyzquu', 'dombra', 'sadak', 'koje', 'audaryspak', 'bagana', 'koi'];
        for (let i = 0; i < gamePages.length; i++) {
            if (path === `${gamePages[i]}.html`) {
                return `menu.html?game=${gamePages[i]}`;
            }
        }
        return path;
    }

    function closeAllGroups(sidebar) {
        if (!sidebar) return;
        sidebar.querySelectorAll('.sidebar-category.is-open').forEach((cat) => {
            cat.classList.remove('is-open');
            cat.setAttribute('aria-expanded', 'false');
        });
        sidebar.querySelectorAll('.submenu.open').forEach((sub) => {
            sub.classList.remove('open');
        });
    }

    function openGroup(cat, sub) {
        if (!cat || !sub) return;
        cat.classList.add('is-open');
        cat.setAttribute('aria-expanded', 'true');
        sub.classList.add('open');
    }

    function toggleSidebarGroup(catEl) {
        const sidebar = document.getElementById('sidebar');
        if (!sidebar || !catEl) return;
        const sub = catEl.nextElementSibling;
        if (!sub || !sub.classList.contains('submenu')) return;

        const wasOpen = sub.classList.contains('open');
        closeAllGroups(sidebar);
        if (!wasOpen) {
            openGroup(catEl, sub);
        }
    }

    function syncSidebarActiveState() {
        const sidebar = document.getElementById('sidebar');
        if (!sidebar) return;

        const currentTarget = resolveCurrentTarget();
        sidebar.querySelectorAll('.sidebar-item.is-active-route').forEach((el) => el.classList.remove('is-active-route'));
        sidebar.querySelectorAll('.sidebar-category.is-current-group').forEach((el) => el.classList.remove('is-current-group'));

        closeAllGroups(sidebar);

        const links = sidebar.querySelectorAll('.sidebar-item[href]');
        let matchedLink = null;
        links.forEach((link) => {
            const href = (link.getAttribute('href') || '').toLowerCase();
            if (href === currentTarget) {
                matchedLink = link;
            }
        });

        if (matchedLink) {
            matchedLink.classList.add('is-active-route');
            const sub = matchedLink.closest('.submenu');
            if (sub) {
                const cat = sub.previousElementSibling;
                if (cat && cat.classList.contains('sidebar-category')) {
                    cat.classList.add('is-current-group');
                    openGroup(cat, sub);
                }
            }
        }
    }

    function toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('dark-overlay');
        if (!sidebar) return;

        const willOpen = !sidebar.classList.contains('active');
        if (willOpen) {
            syncSidebarActiveState();
        }
        sidebar.classList.toggle('active');
        if (overlay) {
            overlay.classList.toggle('active');
        }
    }

    function bindCategoryHandlers() {
        const sidebar = document.getElementById('sidebar');
        if (!sidebar) return;
        sidebar.querySelectorAll('.sidebar-category').forEach((cat) => {
            cat.setAttribute('role', 'button');
            cat.setAttribute('tabindex', '0');
            cat.setAttribute('aria-expanded', 'false');
            if (!cat.dataset.accBound) {
                cat.dataset.accBound = '1';
                cat.addEventListener('click', () => toggleSidebarGroup(cat));
                cat.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleSidebarGroup(cat);
                    }
                });
            }
        });
    }

    global.toggleSidebar = toggleSidebar;
    global.toggleSidebarGroup = toggleSidebarGroup;
    global.syncSidebarActiveState = syncSidebarActiveState;

    document.addEventListener('DOMContentLoaded', () => {
        bindCategoryHandlers();
        syncSidebarActiveState();
    });
})(window);
