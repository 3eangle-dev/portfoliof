/* ==========================================================================
   Atelier Couture — Shopify Theme JavaScript
   ========================================================================== */

(function() {
  'use strict';

  /* ==========================================================================
     Utility Functions
     ========================================================================== */
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

  const debounce = (fn, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), delay);
    };
  };

  const throttle = (fn, limit) => {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) { fn(...args); inThrottle = true; setTimeout(() => inThrottle = false, limit); }
    };
  };

  /* ==========================================================================
     Header Scroll Effect
     ========================================================================== */
  const header = $('.header');
  if (header) {
    const handleScroll = throttle(() => {
      header.classList.toggle('header--scrolled', window.scrollY > 20);
    }, 100);
    window.addEventListener('scroll', handleScroll, { passive: true });
  }

  /* ==========================================================================
     Mobile Menu Toggle
     ========================================================================== */
  const mobileToggle = $('.header__mobile-toggle');
  const mobileMenu = $('.mobile-menu');
  const mobileClose = $('.mobile-menu__close');

  if (mobileToggle && mobileMenu) {
    const openMenu = () => {
      mobileMenu.classList.add('mobile-menu--open');
      document.body.style.overflow = 'hidden';
      mobileToggle.setAttribute('aria-expanded', 'true');
      mobileMenu.querySelector('.mobile-menu__link')?.focus();
    };

    const closeMenu = () => {
      mobileMenu.classList.remove('mobile-menu--open');
      document.body.style.overflow = '';
      mobileToggle.setAttribute('aria-expanded', 'false');
      mobileToggle.focus();
    };

    mobileToggle.addEventListener('click', openMenu);
    mobileClose?.addEventListener('click', closeMenu);
    mobileMenu.addEventListener('click', (e) => { if (e.target === mobileMenu) closeMenu(); });

    // Close on escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('mobile-menu--open')) closeMenu();
    });

    // Close on link click
    $$('.mobile-menu__link', mobileMenu).forEach(link => {
      link.addEventListener('click', closeMenu);
    });
  }

  /* ==========================================================================
     Portfolio Filter
     ========================================================================== */
  const filterButtons = $$('.portfolio-filter__btn');
  const projectCards = $$('.project-card');

  if (filterButtons.length && projectCards.length) {
    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;

        // Update active button
        filterButtons.forEach(b => b.classList.remove('portfolio-filter__btn--active'));
        btn.classList.add('portfolio-filter__btn--active');

        // Filter cards with animation
        projectCards.forEach(card => {
          const categories = card.dataset.categories?.split(' ') || [];
          const show = filter === 'all' || categories.includes(filter);

          if (show) {
            card.style.display = '';
            card.style.animation = 'fadeUp 0.4s ease forwards';
          } else {
            card.style.animation = 'fadeUp 0.2s ease reverse forwards';
            setTimeout(() => { card.style.display = 'none'; }, 200);
          }
        });
      });
    });
  }

  /* ==========================================================================
     FAQ Accordion
     ========================================================================== */
  $$('.faq__question').forEach(question => {
    question.addEventListener('click', () => {
      const item = question.closest('.faq__item');
      const isOpen = item.hasAttribute('open');

      // Close all others (optional - remove for multi-open)
      $$('.faq__item').forEach(other => {
        if (other !== item) other.removeAttribute('open');
      });

      item.toggleAttribute('open');
      question.setAttribute('aria-expanded', !isOpen);
    });
  });

  /* ==========================================================================
     Form Handling (Shopify Forms + AJAX)
     ========================================================================== */
  $$('form[data-ajax]').forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = form.querySelector('[type="submit"]');
      const messageEl = form.querySelector('.form__message');
      const originalText = submitBtn?.textContent;

      submitBtn?.setAttribute('disabled', 'true');
      submitBtn && (submitBtn.textContent = 'Sending...');
      messageEl?.classList.remove('form__message--success', 'form__message--error');
      messageEl && (messageEl.style.display = 'none');

      try {
        const formData = new FormData(form);
        // Add form type for Shopify Forms
        formData.append('form_type', form.dataset.formType || 'contact');
        formData.append('utf8', '✓');

        const response = await fetch(window.location.pathname, {
          method: 'POST',
          body: formData,
          headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
          messageEl?.classList.add('form__message--success');
          messageEl && (messageEl.textContent = form.dataset.successMessage || 'Thank you! We\'ll be in touch soon.');
          messageEl && (messageEl.style.display = 'block');
          form.reset();
        } else {
          throw new Error('Form submission failed');
        }
      } catch (error) {
        messageEl?.classList.add('form__message--error');
        messageEl && (messageEl.textContent = form.dataset.errorMessage || 'Something went wrong. Please try again.');
        messageEl && (messageEl.style.display = 'block');
      } finally {
        submitBtn?.removeAttribute('disabled');
        submitBtn && (submitBtn.textContent = originalText);
      }
    });
  });

  /* ==========================================================================
     Wholesale Inquiry Form - Dynamic Fields
     ========================================================================== */
  const wholesaleForm = $('#wholesale-form');
  if (wholesaleForm) {
    const companyType = wholesaleForm.querySelector('[name="company_type"]');
    const minOrderField = wholesaleForm.querySelector('[name="min_order_qty"]').closest('.form__field');

    const toggleMinOrder = () => {
      if (companyType?.value === 'boutique' || companyType?.value === 'interior_designer') {
        minOrderField?.classList.remove('hidden');
      } else {
        minOrderField?.classList.add('hidden');
      }
    };

    companyType?.addEventListener('change', toggleMinOrder);
    toggleMinOrder();
  }

  /* ==========================================================================
     Image Lazy Loading Enhancement
     ========================================================================== */
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
          }
          if (img.dataset.srcset) {
            img.srcset = img.dataset.srcset;
            img.removeAttribute('data-srcset');
          }
          img.classList.add('loaded');
          observer.unobserve(img);
        }
      });
    }, { rootMargin: '50px 0px', threshold: 0.01 });

    $$('img[data-src]').forEach(img => imageObserver.observe(img));
  }

  /* ==========================================================================
     Smooth Scroll for Anchor Links
     ========================================================================== */
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = $(targetId);
      if (target) {
        e.preventDefault();
        const headerHeight = header?.offsetHeight || 0;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
        target.focus({ preventScroll: true });
      }
    });
  });

  /* ==========================================================================
     Cart Drawer (Placeholder - integrate with Shopify Cart API)
     ========================================================================== */
  const cartDrawer = $('#cart-drawer');
  const cartTriggers = $$('[data-cart-trigger]');

  if (cartDrawer && cartTriggers.length) {
    const openCart = () => {
      cartDrawer.classList.add('drawer--open');
      document.body.style.overflow = 'hidden';
      // Fetch cart content via Shopify Cart API
      fetch('/cart?view=drawer')
        .then(res => res.text())
        .then(html => {
          cartDrawer.querySelector('.drawer__panel')!.innerHTML = html;
        });
    };

    const closeCart = () => {
      cartDrawer.classList.remove('drawer--open');
      document.body.style.overflow = '';
    };

    cartTriggers.forEach(trigger => trigger.addEventListener('click', openCart));
    cartDrawer.querySelector('.drawer__overlay')?.addEventListener('click', closeCart);
    cartDrawer.querySelector('[data-cart-close]')?.addEventListener('click', closeCart);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && cartDrawer.classList.contains('drawer--open')) closeCart();
    });
  }

  /* ==========================================================================
     Search Modal (Placeholder)
     ========================================================================== */
  const searchModal = $('#search-modal');
  const searchTriggers = $$('[data-search-trigger]');

  if (searchModal && searchTriggers.length) {
    const openSearch = () => {
      searchModal.classList.add('modal--open');
      document.body.style.overflow = 'hidden';
      searchModal.querySelector('input[type="search"]')?.focus();
    };

    const closeSearch = () => {
      searchModal.classList.remove('modal--open');
      document.body.style.overflow = '';
    };

    searchTriggers.forEach(trigger => trigger.addEventListener('click', openSearch));
    searchModal.querySelector('.modal__overlay')?.addEventListener('click', closeSearch);
    searchModal.querySelector('[data-search-close]')?.addEventListener('click', closeSearch);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchModal.classList.contains('modal--open')) closeSearch();
    });
  }

  /* ==========================================================================
     Scroll Reveal Animation
     ========================================================================== */
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-fade-up');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    $$('.animate-on-scroll').forEach(el => revealObserver.observe(el));
  }

  /* ==========================================================================
     Gallery Lightbox (Simple)
     ========================================================================== */
  $$('.project-detail__gallery img').forEach(img => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', () => {
      const overlay = document.createElement('div');
      overlay.className = 'lightbox-overlay';
      overlay.innerHTML = `
        <button class="lightbox-close" aria-label="Close">&times;</button>
        <img src="${img.src}" alt="${img.alt}" class="lightbox-image">
      `;
      document.body.appendChild(overlay);
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => overlay.classList.add('lightbox--open'));

      const close = () => {
        overlay.classList.remove('lightbox--open');
        setTimeout(() => { document.body.removeChild(overlay); document.body.style.overflow = ''; }, 300);
      };
      overlay.querySelector('.lightbox-close').addEventListener('click', close);
      overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
      document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
    });
  });

  /* Lightbox styles injected dynamically */
  const lightboxStyles = `
    .lightbox-overlay {
      position: fixed; inset: 0; z-index: 1000;
      display: flex; align-items: center; justify-content: center;
      background: rgba(0,0,0,0.95); opacity: 0; visibility: hidden;
      transition: opacity 0.3s ease, visibility 0.3s ease;
    }
    .lightbox-overlay.lightbox--open { opacity: 1; visibility: visible; }
    .lightbox-close {
      position: absolute; top: 24px; right: 24px;
      width: 48px; height: 48px; border-radius: 50%;
      background: rgba(255,255,255,0.1); color: #fff;
      font-size: 1.5rem; display: flex; align-items: center; justify-content: center;
      transition: background 0.2s ease;
    }
    .lightbox-close:hover { background: rgba(255,255,255,0.2); }
    .lightbox-image { max-width: 90vw; max-height: 85vh; object-fit: contain; }
    @media (max-width: 639px) { .lightbox-close { top: 12px; right: 12px; width: 40px; height: 40px; } }
  `;
  const styleSheet = document.createElement('style');
  styleSheet.textContent = lightboxStyles;
  document.head.appendChild(styleSheet);

})();