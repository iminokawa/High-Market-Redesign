/**
 * Application entry point (High Market v2 — High Fidelity):
 * binds all UI event listeners, restores session UI, and renders initial views.
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});

  function bindHeaderScrollShrink() {
    const header = document.querySelector("#siteHeader");
    if (!header) return;

    let isScrolled = false;

    function updateHeaderSize() {
      const y = window.scrollY;
      if (!isScrolled && y > 32) {
        isScrolled = true;
        header.classList.add("is-scrolled");
      } else if (isScrolled && y < 12) {
        isScrolled = false;
        header.classList.remove("is-scrolled");
      }
    }

    window.addEventListener("scroll", updateHeaderSize, { passive: true });
    HM.resetHeaderScroll = () => {
      isScrolled = false;
      header.classList.remove("is-scrolled");
    };
    updateHeaderSize();
  }

  function bindMobileZoomLock() {
    // Prevent iOS Safari pinch-to-zoom gestures
    ["gesturestart", "gesturechange", "gestureend"].forEach((evt) => {
      document.addEventListener(
        evt,
        (event) => {
          event.preventDefault();
        },
        { passive: false }
      );
    });

    // Prevent multi-touch pinch zoom on mobile browsers
    document.addEventListener(
      "touchmove",
      (event) => {
        if (event.touches && event.touches.length > 1) {
          event.preventDefault();
        }
      },
      { passive: false }
    );

    // Prevent double-tap zoom on non-interactive surfaces while keeping taps responsive
    let lastTouchEnd = 0;
    document.addEventListener(
      "touchend",
      (event) => {
        const now = Date.now();
        if (now - lastTouchEnd <= 300) {
          const target = event.target;
          const isInteractive =
            target &&
            target.closest &&
            target.closest("button, a, input, select, textarea, label");
          if (!isInteractive) {
            event.preventDefault();
          }
        }
        lastTouchEnd = now;
      },
      { passive: false }
    );
  }

  function bindBackToTop() {
    const btn = document.querySelector("#backToTopBtn");
    if (!btn) return;

    function updateVisibility() {
      btn.classList.toggle("is-visible", window.scrollY > 240);
    }

    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", updateVisibility, { passive: true });
    updateVisibility();
  }

  function init() {
    // 1. Bind interactive event handlers
    bindMobileZoomLock();
    bindHeaderScrollShrink();
    bindBackToTop();
    HM.utils.bindPHPhoneInputs();
    HM.router.bindEvents();
    HM.pickupTicket.bindEvents();
    HM.pages.auth.bindEvents();
    HM.pages.account.bindEvents();
    HM.pages.home.bindEvents();
    HM.pages.catalog.bindEvents();
    HM.productCard.bindGridEvents("favoritesGrid");
    HM.pages.productOverview.bindEvents();
    HM.pages.events.bindEvents();
    HM.pages.tradeIn.bindEvents();
    HM.pages.cart.bindEvents();
    HM.pages.shipping.bindEvents();
    HM.pages.preorders.bindEvents();
    HM.pages.checkout.bindEvents();

    // 2. Sync auth header state, favorites & pre-order queue
    HM.pages.auth.syncHeaderAuthUI();
    HM.favorites.syncUI();
    HM.pages.checkout.syncPreorderQueueUI();

    // 3. Render initial views & sync current URL route
    HM.pages.home.render();
    HM.pages.catalog.renderProducts();
    HM.pages.catalog.renderPreorders();
    HM.pages.catalog.renderSingles();
    HM.pages.catalog.renderPacks();
    HM.pages.catalog.renderAccessories();
    HM.pages.events.render();
    HM.pages.cart.render();
    HM.pages.tradeIn.render();
    HM.router.initRoute();
  }

  init();
})();
