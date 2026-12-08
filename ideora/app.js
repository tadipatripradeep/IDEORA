(() => {
  'use strict';

  const STORAGE_DOWNLOADS = 'ideora_downloads_v1';

  const DETAILS_CATALOG = {
    'versus-apk': {
      title: 'Versus — Android App (APK)',
      downloadHref: 'downloads/versus-android-v1.0.apk',
      downloadName: 'versus-android-v1.0.apk',
      sections: [
        {
          heading: 'Package Information',
          items: [
            'File: versus-android-v1.0.apk (29.44 MB)',
            'Application ID: com.example (Android SDK 24+ / Android 7.0+)',
            'Includes 114+ offline two-player mini-games, 1P vs AI, and WebRTC P2P play.'
          ]
        },
        {
          heading: 'How to Install on Android',
          ordered: true,
          items: [
            'Tap "Download APK" to save versus-android-v1.0.apk to your phone.',
            'Open the downloaded file from your browser Downloads or Files app.',
            'If prompted, allow "Install unknown apps" for your browser or file manager, then tap Install.'
          ]
        }
      ]
    },
    'novacart-zip': {
      title: 'NovaCart — React E-Commerce Web App',
      downloadHref: 'downloads/novacart-ecommerce-web.zip',
      downloadName: 'novacart-ecommerce-web.zip',
      sections: [
        {
          heading: 'Included Features',
          items: [
            '12 curated products across 5 categories with real-time search and sorting.',
            'Slide-out Cart Drawer, persistent Wishlist, and Quick View product modal.',
            'Promo codes included: SAVE20 (20% off), SAVE10 (10% off), FREESHIP.'
          ]
        },
        {
          heading: 'How to Run After Downloading',
          ordered: true,
          items: [
            'Extract novacart-ecommerce-web.zip into any folder.',
            'Open index.html directly in Chrome or Edge — or double-click run-local.bat.',
            'Optional developer workflow: run npm install && npm run dev with Node.js 18+.'
          ]
        }
      ]
    },
    'versus-web-zip': {
      title: 'Versus — Offline Web PWA Bundle',
      downloadHref: 'downloads/versus-web-pwa.zip',
      downloadName: 'versus-web-pwa.zip',
      sections: [
        {
          heading: 'Bundle Specs',
          items: [
            'Stack: Vanilla TypeScript, shared Canvas 2D renderer, Vite PWA build.',
            'No ads, no accounts, no tracking — portrait split-screen play on any device.',
            'MIT Licensed production dist/ archive ready for static hosting or local preview.'
          ]
        },
        {
          heading: 'Quick Launch',
          ordered: true,
          items: [
            'Extract versus-web-pwa.zip.',
            'Serve the extracted folder with any static HTTP server (e.g. npx serve or VS Code Live Server).'
          ]
        }
      ]
    },
    'project-versus': {
      title: 'Project: Versus Multiplayer Arcade',
      downloadHref: 'downloads/versus-android-v1.0.apk',
      downloadName: 'versus-android-v1.0.apk',
      sections: [
        {
          heading: 'Engineering Summary',
          items: [
            'Dual-edge table-first UX where Red plays from the bottom and Blue plays inverted from the top.',
            'Bundled into a native Android Kotlin Compose WebView shell with WebRTC multiplayer support.',
            'Compiled APK is live and downloadable right from the IDEORA Apps section.'
          ]
        }
      ]
    },
    'project-novacart': {
      title: 'Project: NovaCart E-Commerce Storefront',
      downloadHref: 'downloads/novacart-ecommerce-web.zip',
      downloadName: 'novacart-ecommerce-web.zip',
      sections: [
        {
          heading: 'Engineering Summary',
          items: [
            'Built with React 18, Tailwind CSS, and Vite plus zero-config standalone index.html launch.',
            'Includes dynamic free-shipping threshold bar ($75), tax calculation, and order confirmation receipts.'
          ]
        }
      ]
    },
    'project-ideora': {
      title: 'Project: IDEORA (IDEA + AURA)',
      sections: [
        {
          heading: 'Studio Identity & Architecture',
          items: [
            'Brand Philosophy: IDEA + AURA — Where Ideas Come Alive.',
            'Built with semantic HTML5, modern CSS (fluid clamp typography, logical properties, :user-invalid), and vanilla JavaScript.',
            'Features native <dialog> overlays, accessible form validation, and live app distribution.'
          ]
        }
      ]
    }
  };

  let toastTimer = null;

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }

  function showToast(message) {
    const toast = document.getElementById('status-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3600);
  }

  // Fallback for browsers without native Invoker Commands (command / commandfor)
  function initInvokerFallback() {
    if ('commandForElement' in HTMLButtonElement.prototype) return;
    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('button[command][commandfor]');
      if (!trigger) return;
      const target = document.getElementById(trigger.getAttribute('commandfor'));
      if (!target || typeof target.showModal !== 'function') return;
      const cmd = trigger.getAttribute('command');
      if (cmd === 'show-modal' && !target.open) target.showModal();
      else if (cmd === 'close' && target.open) target.close();
    });
  }

  // Fallback for browsers without native <dialog closedby="any">
  function initClosedByFallback() {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    });
  }

  function syncDownloadCounts() {
    const counts = loadJson(STORAGE_DOWNLOADS, {});
    document.querySelectorAll('[data-count-for]').forEach((el) => {
      const id = el.getAttribute('data-count-for');
      el.textContent = String(counts[id] || 0);
    });
  }

  function recordDownload(appId, appName) {
    const counts = loadJson(STORAGE_DOWNLOADS, {});
    counts[appId] = (counts[appId] || 0) + 1;
    saveJson(STORAGE_DOWNLOADS, counts);
    syncDownloadCounts();
    showToast(`Downloading ${appName}...`);
  }

  function updateAppMetric() {
    const metricEl = document.getElementById('metric-app-count');
    const count = document.querySelectorAll('#apps-grid .app-card').length;
    if (metricEl) metricEl.textContent = `${count} Apps`;
  }

  function initAppsFiltering() {
    const searchInput = document.getElementById('app-search-input');
    const searchForm = document.getElementById('apps-search-form');
    const filterButtons = document.querySelectorAll('.filter-chip[data-filter]');
    const emptyState = document.getElementById('apps-empty-state');
    let activePlatform = 'all';

    const applyFilter = () => {
      const query = (searchInput?.value || '').trim().toLowerCase();
      const cards = document.querySelectorAll('#apps-grid .app-card');
      let visibleCount = 0;

      for (const card of cards) {
        const platformMatch = activePlatform === 'all' || card.dataset.platform === activePlatform;
        const textMatch = !query || card.textContent.toLowerCase().includes(query);
        const show = platformMatch && textMatch;
        card.hidden = !show;
        if (show) visibleCount += 1;
      }

      if (emptyState) emptyState.hidden = visibleCount > 0;
    };

    searchForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      applyFilter();
    });

    searchInput?.addEventListener('input', applyFilter);

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activePlatform = btn.dataset.filter || 'all';
        filterButtons.forEach((b) => {
          const selected = b === btn;
          b.classList.toggle('is-selected', selected);
          b.setAttribute('aria-pressed', String(selected));
        });
        applyFilter();
      });
    });

    return applyFilter;
  }

  function openDetailDialog(detailKey) {
    const dialog = document.getElementById('detail-dialog');
    const titleEl = document.getElementById('detail-dialog-title');
    const bodyEl = document.getElementById('detail-dialog-body');
    const dlEl = document.getElementById('detail-dialog-download');
    const item = DETAILS_CATALOG[detailKey];
    if (!dialog || !titleEl || !bodyEl || !item) return;

    titleEl.textContent = item.title;
    bodyEl.replaceChildren();

    for (const section of item.sections) {
      const h2 = document.createElement('h2');
      h2.textContent = section.heading;
      const list = document.createElement(section.ordered ? 'ol' : 'ul');
      for (const text of section.items) {
        const li = document.createElement('li');
        li.textContent = text;
        list.append(li);
      }
      bodyEl.append(h2, list);
    }

    if (dlEl) {
      if (item.downloadHref) {
        dlEl.href = item.downloadHref;
        dlEl.download = item.downloadName || '';
        dlEl.dataset.appId = detailKey.replace('project-', '') === 'versus' ? 'versus-apk' : detailKey;
        dlEl.dataset.appName = item.title;
        dlEl.hidden = false;
      } else {
        dlEl.hidden = true;
      }
    }

    dialog.showModal();
  }

  // Accessible after-interaction validation synced with :user-invalid & ARIA
  function initAccessibleValidation() {
    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.className = 'visually-hidden';
    document.body.append(announcer);

    let announceTimer;
    let announcedField;
    const flagged = new WeakSet();
    const announced = new WeakSet();
    const dirtyFallback = new WeakMap();
    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');

    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const announceError = (el) => {
      const errorEl = document.getElementById(el.dataset.error);
      if (!errorEl) return;
      const labelText = el.labels?.[0]?.textContent?.replace('*', '').trim() || '';
      const msg = errorEl.textContent.replace(/\s+/g, ' ').trim();
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = labelText ? `${labelText}: ${msg}` : msg;
      }, 500);
    };

    const syncAria = (el, announce = false) => {
      if (!el.matches?.('input, select, textarea')) return;
      const invalid = supportsUserInvalid
        ? el.matches(':user-invalid')
        : el.classList.contains('user-invalid-fallback');

      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    document.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));

    if (!supportsUserInvalid) {
      const updateFallback = (el) => {
        const valid = el.validity.valid;
        el.classList.toggle('user-invalid-fallback', !valid);
        el.classList.toggle('user-valid-fallback', valid);
      };
      document.addEventListener('input', (e) => {
        const el = e.target;
        if (!el.checkValidity) return;
        const state = dirtyFallback.get(el) || { interacted: false, blurred: false };
        state.interacted = true;
        dirtyFallback.set(el, state);
        if (state.blurred) updateFallback(el);
      });
      document.addEventListener('blur', (e) => {
        const el = e.target;
        if (!el.checkValidity) return;
        const state = dirtyFallback.get(el) || { interacted: false, blurred: false };
        state.blurred = true;
        dirtyFallback.set(el, state);
        if (state.interacted) updateFallback(el);
      }, true);
      document.addEventListener('invalid', (e) => {
        dirtyFallback.set(e.target, { interacted: true, blurred: true });
        updateFallback(e.target);
      }, true);
    }

    document.addEventListener('blur', (e) => syncAria(e.target, true), true);
    document.addEventListener('input', (e) => {
      if (e.target.hasAttribute('aria-invalid')) syncAria(e.target);
    });
    document.addEventListener('change', (e) => syncAria(e.target, true), true);
    document.addEventListener('invalid', (e) => {
      announced.add(e.target);
      syncAria(e.target);
    }, true);
    document.addEventListener('reset', (e) => {
      setTimeout(() => {
        [...e.target.elements].forEach((el) => {
          el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          dirtyFallback.delete(el);
          syncAria(el);
        });
      });
    }, true);
  }

  function initContactForm() {
    const form = document.getElementById('contact-form');
    const successEl = document.getElementById('contact-success');
    if (!form || !successEl) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.querySelector(':invalid')?.focus();
        return;
      }
      const senderName = form.elements.namedItem('name').value.trim();
      successEl.textContent = `Thanks, ${senderName}! Your message has been logged for IDEORA — Where Ideas Come Alive.`;
      successEl.hidden = false;
      showToast('Message received by IDEORA Studio!');
      form.reset();
    });
  }

  function initCrystalParallax() {
    const stage = document.getElementById('crystal-stage');
    if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    stage.addEventListener('pointermove', (e) => {
      const rect = stage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const frame = stage.querySelector('.crystal-frame');
      if (frame) {
        frame.style.transform = `perspective(700px) rotateY(${(x * 8).toFixed(2)}deg) rotateX(${(-y * 8).toFixed(2)}deg)`;
      }
    });

    stage.addEventListener('pointerleave', () => {
      const frame = stage.querySelector('.crystal-frame');
      if (frame) frame.style.transform = '';
    });
  }

  function initPointerInteractions() {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointer.matches || reducedMotion.matches) return;

    const tiltableSelector = '.app-card, .project-card, .service-item, .pillar-card';
    let activeCard = null;
    let activeButton = null;
    let framePending = false;
    let latestX = 0;
    let latestY = 0;

    const resetCard = (card) => {
      if (!card) return;
      card.classList.remove('pointer-tilting');
      card.style.removeProperty('transform');
      card.style.removeProperty('--pointer-x');
      card.style.removeProperty('--pointer-y');
    };

    const resetButton = (button) => {
      if (!button) return;
      button.classList.remove('pointer-nudging');
      button.style.removeProperty('--nudge-x');
      button.style.removeProperty('--nudge-y');
    };

    document.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      latestX = event.clientX;
      latestY = event.clientY;

      if (!framePending) {
        framePending = true;
        requestAnimationFrame(() => {
          document.documentElement.style.setProperty('--cursor-x', `${latestX}px`);
          document.documentElement.style.setProperty('--cursor-y', `${latestY}px`);
          framePending = false;
        });
      }

      const target = event.target instanceof Element ? event.target : null;
      const card = target?.closest(tiltableSelector) || null;
      if (card !== activeCard) {
        resetCard(activeCard);
        activeCard = card;
      }

      if (card) {
        const rect = card.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
        const y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
        const tiltX = (-y * 2.4).toFixed(2);
        const tiltY = (x * 2.4).toFixed(2);
        card.classList.add('pointer-tilting');
        card.style.setProperty('--pointer-x', `${((x + 1) * 50).toFixed(1)}%`);
        card.style.setProperty('--pointer-y', `${((y + 1) * 50).toFixed(1)}%`);
        card.style.transform = `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-2px)`;
      }

      const button = target?.closest('.btn, .btn-text-link, .filter-chip, .btn-icon') || null;
      if (button !== activeButton) {
        resetButton(activeButton);
        activeButton = button;
      }
      if (button) {
        const rect = button.getBoundingClientRect();
        const x = (event.clientX - (rect.left + rect.width / 2)) / rect.width;
        const y = (event.clientY - (rect.top + rect.height / 2)) / rect.height;
        button.classList.add('pointer-nudging');
        button.style.setProperty('--nudge-x', `${(x * 2.2).toFixed(2)}px`);
        button.style.setProperty('--nudge-y', `${(y * 2.2).toFixed(2)}px`);
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      resetCard(activeCard);
      resetButton(activeButton);
      activeCard = null;
      activeButton = null;
      document.documentElement.style.removeProperty('--cursor-x');
      document.documentElement.style.removeProperty('--cursor-y');
    }, true);
  }

  function initNavObserver() {
    const mobileNav = document.getElementById('mobile-nav-dialog');

    document.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav?.close();
      });
    });

    // Prefetch sibling pages on idle/hover so menu navigation opens instantly
    if (location.protocol.startsWith('http')) {
      const prefetched = new Set();
      const prefetchPage = (href) => {
        if (!href || prefetched.has(href) || !href.endsWith('.html')) return;
        prefetched.add(href);
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.as = 'document';
        link.href = href;
        document.head.append(link);
      };

      document.querySelectorAll('.nav-link, .mobile-nav-link').forEach((a) => {
        const href = a.getAttribute('href');
        a.addEventListener('pointerenter', () => prefetchPage(href), { once: true, passive: true });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initInvokerFallback();
    initClosedByFallback();
    if (document.getElementById('apps-grid')) {
      updateAppMetric();
      syncDownloadCounts();
      initAppsFiltering();
    }
    initAccessibleValidation();
    initContactForm();
    initCrystalParallax();
    initPointerInteractions();
    initNavObserver();

    // Delegated clicks for downloads and inspector buttons
    document.addEventListener('click', (event) => {
      const downloadTrigger = event.target.closest('a.download-btn, #detail-dialog-download');
      if (downloadTrigger && downloadTrigger.dataset.appId) {
        recordDownload(downloadTrigger.dataset.appId, downloadTrigger.dataset.appName || 'IDEORA App');
      }

      const inspectBtn = event.target.closest('[data-inspect]');
      if (inspectBtn) {
        openDetailDialog(inspectBtn.dataset.inspect);
      }
    });
  });
})();
