/**
 * Home page renderer:
 * Dynamic rotating dual hero promo cards (highlighting discounted products + Cubao store promos),
 * weekly store events, and featured Riftbound & Pokémon releases.
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});
  HM.pages = HM.pages || {};

  let featuredIndex = 0;
  let storePromoIndex = 0;
  let featuredSlides = [];
  let featuredTimer = null;
  let storePromoTimer = null;
  let featuredPaused = false;
  let storePromoPaused = false;

  function buildFeaturedSlides() {
    const allStorefront = HM.catalog.storefrontProducts || [];
    const discounted = allStorefront.filter((item) => Boolean(item.originalPrice));

    const slides = [];
    const usedIds = new Set();

    function pickOne(candidates, fallbackCandidates = []) {
      const pool = [...candidates, ...fallbackCandidates].filter((p) => p && !usedIds.has(p.id));
      if (!pool.length) return null;
      const chosen = pool[0];
      usedIds.add(chosen.id);
      return chosen;
    }

    // 1. Headline discounted featured 30th Celebration item
    const headlineFeatured = pickOne(
      HM.catalog.featured.filter((p) => Boolean(p.originalPrice)),
      HM.catalog.featured
    );
    if (headlineFeatured) slides.push(headlineFeatured);

    // 2. One highlight per major game & category (preferring discounted items)
    const gameBuckets = ["mtg", "riftbound", "lorcana", "pokemon", "accessories"];
    for (const bucket of gameBuckets) {
      const discountedInBucket = discounted
        .filter((p) => p.game === bucket)
        .sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
      const fallbackInBucket = allStorefront.filter((p) => p.game === bucket);
      const chosen = pickOne(discountedInBucket, fallbackInBucket);
      if (chosen) slides.push(chosen);
    }

    return slides.slice(0, 6);
  }

  function getPromoCopy(product) {
    if (product.details?.description) {
      return product.details.description;
    }
    const gameName =
      product.game === "accessories"
        ? "High Market Accessories"
        : HM.GAMES[product.game]?.name || "High Market";
    if (product.section === "singles") {
      const finish = product.foil ? "Foil" : "Non-foil";
      return `Authentic ${gameName} single (${product.type} · ${finish}). Inspected by our Cubao team and shipped in protective sleeves or ready for in-store pickup.`;
    }
    if (product.section === "accessories") {
      return `Tournament-ready ${product.type.toLowerCase()} stocked at High Market Cubao to keep your decks protected on game night.`;
    }
    return `Factory-sealed ${gameName} release available for delivery or free in-store pickup at High Market Cubao.`;
  }

  function renderFeaturedPromo() {
    const container = document.querySelector("#homeFeaturedPromo");
    if (!container) return;

    if (!featuredSlides.length) {
      featuredSlides = buildFeaturedSlides();
    }
    const product = featuredSlides[featuredIndex % featuredSlides.length];
    if (!product) return;

    const { escapeHtml, formatPeso } = HM.utils;
    const gameLabel =
      product.game === "accessories"
        ? "Accessories"
        : HM.GAMES[product.game]?.short || "High Market";

    const pillClass = product.originalPrice ? "promo-pill promo-pill--sale" : "promo-pill";
    const pillText = product.originalPrice
      ? `${product.discountLabel} · Featured Deal`
      : `${gameLabel} · Spotlight`;

    const priceMarkup = product.originalPrice
      ? `
        <div class="promo-price-line">
          <del>${formatPeso(product.originalPrice)}</del>
          <strong>${formatPeso(product.price)}</strong>
        </div>
      `
      : `
        <div class="promo-price-line promo-price-line--regular">
          <strong>${formatPeso(product.price)}</strong>
        </div>
      `;

    const cardImgClass = product.isCard ? "promo-art-photo--card" : "";

    const dotsMarkup = featuredSlides
      .map(
        (slide, idx) => `
          <button
            type="button"
            class="promo-dot ${idx === featuredIndex ? "is-active" : ""}"
            data-featured-slide="${idx}"
            aria-label="Highlight ${idx + 1}: ${escapeHtml(slide.name)}"
            aria-pressed="${idx === featuredIndex}"
          ></button>
        `
      )
      .join("");

    container.innerHTML = `
      <div class="promo-card-body promo-slide-enter">
        <span class="${pillClass}">${escapeHtml(pillText)}</span>
        <h2>${escapeHtml(product.name)}</h2>
        <p>${escapeHtml(getPromoCopy(product))}</p>
        ${priceMarkup}
        <div class="promo-card-actions">
          <button type="button" class="primary-button" data-shop-deals="true">
            Shop On Sale
          </button>
          <button
            type="button"
            class="secondary-button"
            data-open-product="${escapeHtml(product.id)}"
          >
            View Details
          </button>
        </div>
      </div>

      <div class="promo-art promo-slide-enter">
        <img
          class="${cardImgClass}"
          src="${escapeHtml(product.image)}"
          alt="${escapeHtml(product.name)}"
        />
      </div>

      <div class="promo-carousel-controls">
        <div class="promo-dots" role="tablist" aria-label="Featured promotions">
          ${dotsMarkup}
        </div>
        <div class="promo-arrow-group">
          <button type="button" class="promo-arrow-btn" data-featured-step="-1" aria-label="Previous featured product">‹</button>
          <button type="button" class="promo-arrow-btn" data-featured-step="1" aria-label="Next featured product">›</button>
        </div>
      </div>
    `;
  }

  function renderStorePromo() {
    const container = document.querySelector("#homeStorePromo");
    if (!container) return;

    const { escapeHtml } = HM.utils;
    const pickup = HM.CONFIG.storePickup;

    const upcomingEventsMarkup = HM.events
      .slice(0, 2)
      .map(
        (event) => `
          <div class="promo-mini-event">
            <div>
              <strong>${escapeHtml(event.title)}</strong>
              <span>${escapeHtml(HM.GAMES[event.game].short)} · ${escapeHtml(event.time)} · ${escapeHtml(event.type)}</span>
            </div>
            <span class="promo-date-badge">${HM.formatEventDate(event.date)}</span>
          </div>
        `
      )
      .join("");

    const storeSlides = [
      {
        pill: "In-Store & Weekly Play",
        title: "Weekly Play, MTG Pre-Release & New Drops",
        body: "Join Friday Night Magic, learn Riftbound with our community guides, or reserve upcoming booster boxes before launch day.",
        extra: `<div class="promo-event-highlights">${upcomingEventsMarkup}</div>`,
        primaryLabel: "Browse All Products",
        primaryPage: "products",
        secondaryLabel: "View Schedule",
        secondaryPage: "events",
      },
      {
        pill: "Free Pickup · Cubao",
        title: "Order Online, Pick Up at High Market Cubao",
        body: "Skip delivery fees! Choose Pick Up in Store at Checkout to receive an instant digital Pickup Ticket for claiming at our Cubao branch.",
        extra: `
          <div class="promo-event-highlights">
            <div class="promo-mini-event">
              <div>
                <strong>${escapeHtml(pickup.branch)}</strong>
                <span>${escapeHtml(pickup.address)}</span>
              </div>
              <span class="promo-date-badge">FREE</span>
            </div>
            <div class="promo-mini-event">
              <div>
                <strong>Instant Store Pickup Ticket</strong>
                <span>${escapeHtml(pickup.hours)} · Present ticket at counter</span>
              </div>
              <span class="promo-date-badge">CUBAO</span>
            </div>
          </div>
        `,
        primaryLabel: "Shop Products",
        primaryPage: "products",
        secondaryLabel: "View Pre-Orders",
        secondaryPage: "preorders",
      },
      {
        pill: "Pre-Orders & Trade-Ins",
        title: "Trade In Singles & Reserve New Releases",
        body: "Turn your extra foil pulls into store credit or lock in sealed displays for Pokémon, MTG, Lorcana, and Riftbound before launch day.",
        extra: `
          <div class="promo-event-highlights">
            <div class="promo-mini-event">
              <div>
                <strong>Sell Your Cards for Cash or Credit</strong>
                <span>Fast in-store appraisal at High Market Cubao</span>
              </div>
              <span class="promo-date-badge">TRADE-IN</span>
            </div>
            <div class="promo-mini-event">
              <div>
                <strong>Upcoming Booster Boxes &amp; ETBs</strong>
                <span>${HM.catalog.preorders.length} pre-order drops open now</span>
              </div>
              <span class="promo-date-badge">NEW</span>
            </div>
          </div>
        `,
        primaryLabel: "Sell Your Cards",
        primaryPage: "sell",
        secondaryLabel: "Shop Pre-Orders",
        secondaryPage: "preorders",
      },
    ];

    const slide = storeSlides[storePromoIndex % storeSlides.length];
    const dotsMarkup = storeSlides
      .map(
        (s, idx) => `
          <button
            type="button"
            class="promo-dot ${idx === storePromoIndex ? "is-active" : ""}"
            data-store-slide="${idx}"
            aria-label="Store highlight ${idx + 1}: ${escapeHtml(s.title)}"
            aria-pressed="${idx === storePromoIndex}"
          ></button>
        `
      )
      .join("");

    container.innerHTML = `
      <div class="promo-card-body promo-slide-enter">
        <span class="promo-pill">${escapeHtml(slide.pill)}</span>
        <h2>${escapeHtml(slide.title)}</h2>
        <p>${escapeHtml(slide.body)}</p>
        ${slide.extra}
        <div class="promo-card-actions">
          <button type="button" class="primary-button" data-page="${slide.primaryPage}">
            ${escapeHtml(slide.primaryLabel)}
          </button>
          <button type="button" class="secondary-button" data-page="${slide.secondaryPage}">
            ${escapeHtml(slide.secondaryLabel)}
          </button>
        </div>
      </div>

      <div class="promo-carousel-controls">
        <div class="promo-dots" role="tablist" aria-label="Store highlights">
          ${dotsMarkup}
        </div>
        <div class="promo-arrow-group">
          <button type="button" class="promo-arrow-btn" data-store-step="-1" aria-label="Previous store highlight">‹</button>
          <button type="button" class="promo-arrow-btn" data-store-step="1" aria-label="Next store highlight">›</button>
        </div>
      </div>
    `;
  }

  function startTimers() {
    clearInterval(featuredTimer);
    clearInterval(storePromoTimer);

    featuredTimer = setInterval(() => {
      if (featuredPaused || HM.state.page !== "home" || !featuredSlides.length) return;
      featuredIndex = (featuredIndex + 1) % featuredSlides.length;
      renderFeaturedPromo();
    }, 5200);

    storePromoTimer = setInterval(() => {
      if (storePromoPaused || HM.state.page !== "home") return;
      storePromoIndex = (storePromoIndex + 1) % 3;
      renderStorePromo();
    }, 6800);
  }

  function render() {
    const { escapeHtml } = HM.utils;

    renderFeaturedPromo();
    renderStorePromo();
    startTimers();

    // Weekly events section
    document.querySelector("#homeEvents").innerHTML = HM.events
      .slice(0, 2)
      .map(
        (event) => `
          <article class="home-event-card">
            <span class="event-date">${HM.formatEventDate(event.date)}</span>
            <div>
              <span class="event-game">${escapeHtml(HM.GAMES[event.game].short)} · ${escapeHtml(event.time)}</span>
              <h3>${escapeHtml(event.title)}</h3>
              <span>${escapeHtml(event.type)}</span>
            </div>
          </article>
        `
      )
      .join("");

    // Featured Riftbound & Pokémon releases row (4 cards)
    const hotReleases = [
      HM.catalog.productById.get("featured-mewtwo-30th"),
      HM.catalog.productById.get("featured-mew-30th"),
      ...HM.catalog.singles.filter((product) => product.game === "riftbound").slice(0, 2),
    ].filter(Boolean);

    HM.productCard.renderGrid("homeRiftbound", hotReleases);
  }

  function bindEvents() {
    HM.productCard.bindGridEvents("homeRiftbound");

    const featuredCard = document.querySelector("#homeFeaturedPromo");
    if (featuredCard) {
      featuredCard.addEventListener("mouseenter", () => { featuredPaused = true; });
      featuredCard.addEventListener("mouseleave", () => { featuredPaused = false; });
      featuredCard.addEventListener("focusin", () => { featuredPaused = true; });
      featuredCard.addEventListener("focusout", () => { featuredPaused = false; });

      featuredCard.addEventListener("click", (event) => {
        const dot = event.target.closest("[data-featured-slide]");
        if (dot) {
          featuredIndex = Number(dot.dataset.featuredSlide) || 0;
          renderFeaturedPromo();
          startTimers();
          return;
        }

        const stepBtn = event.target.closest("[data-featured-step]");
        if (stepBtn && featuredSlides.length) {
          const delta = Number(stepBtn.dataset.featuredStep) || 1;
          featuredIndex = (featuredIndex + delta + featuredSlides.length) % featuredSlides.length;
          renderFeaturedPromo();
          startTimers();
          return;
        }

        const shopDealsBtn = event.target.closest("[data-shop-deals]");
        if (shopDealsBtn) {
          HM.state.productsGame = "sale";
          HM.state.productsPage = 1;
          HM.router.setPage("products");
        }
      });
    }

    const storeCard = document.querySelector("#homeStorePromo");
    if (storeCard) {
      storeCard.addEventListener("mouseenter", () => { storePromoPaused = true; });
      storeCard.addEventListener("mouseleave", () => { storePromoPaused = false; });
      storeCard.addEventListener("focusin", () => { storePromoPaused = true; });
      storeCard.addEventListener("focusout", () => { storePromoPaused = false; });

      storeCard.addEventListener("click", (event) => {
        const dot = event.target.closest("[data-store-slide]");
        if (dot) {
          storePromoIndex = Number(dot.dataset.storeSlide) || 0;
          renderStorePromo();
          startTimers();
          return;
        }

        const stepBtn = event.target.closest("[data-store-step]");
        if (stepBtn) {
          const delta = Number(stepBtn.dataset.storeStep) || 1;
          storePromoIndex = (storePromoIndex + delta + 3) % 3;
          renderStorePromo();
          startTimers();
        }
      });
    }

    document.addEventListener("click", (event) => {
      const openBtn = event.target.closest("[data-open-product]");
      if (!openBtn) return;
      HM.pages.productOverview.open(openBtn.dataset.openProduct, HM.state.page);
    });
  }

  HM.pages.home = {
    render,
    bindEvents,
  };
})();
