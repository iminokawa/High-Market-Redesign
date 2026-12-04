/**
 * Dedicated Product Overview Page (Figma 45:3686):
 * Displays high-resolution artwork/photo, price, quantity pill stepper,
 * Add to Cart (yellow->black hover), Buy Now (green->lime hover), and rich Product Details.
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});
  HM.pages = HM.pages || {};

  const BACK_LABELS = {
    home: "Back to Home",
    products: "Back to Products",
    preorders: "Back to Pre-Orders",
    favorites: "Back to Favorites",
    singles: "Back to Singles",
    packs: "Back to Packs & Boxes",
    accessories: "Back to Accessories",
    cart: "Back to My Cart",
    account: "Back to Account Details",
  };

  function open(productId, returnPage = "products") {
    const product = HM.catalog.productById.get(productId);
    if (!product) return;

    HM.state.overviewProductId = product.id;
    HM.state.overviewReturnPage = returnPage || "products";
    HM.state.overviewQty = 1;

    HM.router.setPage("productOverview");
  }

  function render() {
    const { escapeHtml, formatPeso } = HM.utils;
    const product =
      HM.catalog.productById.get(HM.state.overviewProductId) || HM.catalog.featured[0];
    if (!product) return;

    const backLabel = BACK_LABELS[HM.state.overviewReturnPage] || "Back to Products";
    document.querySelector("#overviewBackLabel").textContent = backLabel;

    const gameName =
      product.game === "accessories"
        ? "High Market Accessories"
        : HM.GAMES[product.game]?.name || "High Market";

    const discountPercent =
      product.discountLabel ||
      (product.originalPrice
        ? `${Math.round((1 - product.price / product.originalPrice) * 100)}% OFF`
        : "");

    const mediaMarkup = product.image
      ? `<img class="overview-photo ${product.isCard ? "overview-photo--card" : ""}" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" />`
      : HM.productCard.createThumbnailMarkup(product);

    const priceMarkup = product.originalPrice
      ? `
        <strong class="overview-price overview-price--sale">${formatPeso(product.price)}</strong>
        <del class="overview-original-price">${formatPeso(product.originalPrice)}</del>
      `
      : `<strong class="overview-price">${formatPeso(product.price)}</strong>`;

    const detailsMarkup = product.details
      ? `
        <p><strong>Manufacturer:</strong> ${escapeHtml(product.details.manufacturer)}</p>
        <p>${escapeHtml(product.details.tagline)}</p>
        <p>${escapeHtml(product.details.description)}</p>
        <p><strong>Contents:</strong></p>
        <ul class="overview-contents-list">
          ${product.details.contents.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}
        </ul>
      `
      : `
        <p><strong>Category:</strong> ${escapeHtml(gameName)} · ${escapeHtml(product.type || product.tag)}</p>
        ${product.section === "singles" ? `<p><strong>Finish:</strong> ${product.foil ? "Foil" : "Non-foil"}</p>` : ""}
        <p>Authentic product verified by the High Market team. Ships securely packed in protective sleeves and rigid mailers, or available for in-store pickup.</p>
        <p>Contact <strong>${escapeHtml(HM.CONFIG.storeEmail)}</strong> for current stock counts and grading photos.</p>
      `;

    const favorited = HM.favorites.isFavorite(product.id);
    const isPreorder = product.section === "preorders";
    const rarityBadge = product.rarity
      ? `<span class="rarity-badge rarity-badge--${HM.utils.getRarityTier(product.rarity)}">${escapeHtml(product.rarity)}</span>`
      : "";

    const preorderNoticeMarkup = isPreorder
      ? `
        <div class="overview-preorder-banner">
          <div class="overview-preorder-banner-top">
            <span class="default-pill-badge">PRE-ORDER ALLOCATION</span>
            ${product.releaseDate ? `<strong class="overview-release-date">Est. Release: ${escapeHtml(product.releaseDate)}</strong>` : ""}
          </div>
          <p>Reserve your guaranteed allocation with a <strong>20% deposit</strong> or pay in full. Ships on release day or ready for free pickup at High Market Cubao.</p>
        </div>
      `
      : "";

    const queuedQty = isPreorder ? HM.state.preorderBag?.get(product.id)?.quantity || 0 : 0;
    const ctaButtonsMarkup = isPreorder
      ? `
        <button type="button" class="secondary-button overview-add-preorder-btn" id="overviewAddPreorderBtn">
          ${queuedQty > 0 ? `Add to Pre-Order (${queuedQty} queued)` : "Add to Pre-Order"}
        </button>
        <button type="button" class="buy-button overview-preorder-cta" id="overviewPreorderBtn">
          Pre-Order Now
        </button>
      `
      : `
        <button type="button" class="add-cart-pill" id="overviewAddToCart">
          <span>Add to Cart</span>
          <span class="cart-icon-wrap" aria-hidden="true">
            <img class="cart-icon-dark" src="assets/figma/add-shopping-cart.svg" alt="" />
            <img class="cart-icon-yellow" src="assets/figma/add-shopping-cart-yellow.svg" alt="" />
          </span>
        </button>
        <button type="button" class="buy-button" id="overviewBuyNow">Buy Now</button>
      `;

    document.querySelector("#productOverviewContent").innerHTML = `
      <div class="overview-image-panel">
        ${discountPercent ? `<span class="discount-badge">${escapeHtml(discountPercent)}</span>` : ""}
        ${mediaMarkup}
      </div>

      <div class="overview-details-panel">
        <div class="overview-top-meta">
          <div class="overview-meta-left">
            <span class="overview-category">${escapeHtml(gameName)} · ${escapeHtml(product.tag || product.type)}</span>
            ${rarityBadge}
          </div>
          <button
            type="button"
            class="overview-favorite-btn ${favorited ? "is-favorited" : ""}"
            id="overviewFavoriteBtn"
            data-favorite="${escapeHtml(product.id)}"
            aria-pressed="${favorited}"
          >
            ${HM.favorites.HEART_ICON_MARKUP}
            <span class="favorite-btn-label">${favorited ? "Favorited" : "Favorite"}</span>
          </button>
        </div>
        <h1 class="overview-title">${escapeHtml(product.name)}</h1>

        <div class="overview-price-block">
          ${priceMarkup}
        </div>

        ${preorderNoticeMarkup}

        <div class="overview-purchase-row">
          <div class="overview-qty-group">
            <span class="overview-qty-label">Quantity</span>
            <div class="qty-stepper" aria-label="Select quantity">
              <button type="button" id="overviewQtyDecrease" aria-label="Decrease quantity">
                <img src="assets/figma/remove-circle.svg" alt="" />
              </button>
              <span class="qty-value" id="overviewQtyValue">${HM.state.overviewQty}</span>
              <button type="button" id="overviewQtyIncrease" aria-label="Increase quantity">
                <img src="assets/figma/add-circle.svg" alt="" />
              </button>
            </div>
          </div>

          <div class="overview-cta-group">
            ${ctaButtonsMarkup}
          </div>
        </div>

        <div class="overview-description">
          <h3>Product Details</h3>
          ${detailsMarkup}
        </div>
      </div>
    `;

    document.querySelector("#overviewFavoriteBtn").addEventListener("click", () => {
      HM.favorites.toggle(product.id);
    });

    document.querySelector("#overviewQtyDecrease").addEventListener("click", () => {
      HM.state.overviewQty = Math.max(1, HM.state.overviewQty - 1);
      document.querySelector("#overviewQtyValue").textContent = String(HM.state.overviewQty);
    });

    document.querySelector("#overviewQtyIncrease").addEventListener("click", () => {
      HM.state.overviewQty += 1;
      document.querySelector("#overviewQtyValue").textContent = String(HM.state.overviewQty);
    });

    if (isPreorder) {
      document.querySelector("#overviewAddPreorderBtn")?.addEventListener("click", () => {
        HM.pages.checkout.addToPreorderBag(product, HM.state.overviewQty);
        const updatedQty = HM.state.preorderBag.get(product.id)?.quantity || 0;
        const addBtn = document.querySelector("#overviewAddPreorderBtn");
        if (addBtn && updatedQty > 0) {
          addBtn.textContent = `Add to Pre-Order (${updatedQty} queued)`;
        }
      });

      document.querySelector("#overviewPreorderBtn")?.addEventListener("click", () => {
        HM.pages.checkout.openPreorderReserve(product, HM.state.overviewQty);
      });
    } else {
      document.querySelector("#overviewAddToCart")?.addEventListener("click", () => {
        HM.pages.cart.addToCart(product, HM.state.overviewQty);
      });

      document.querySelector("#overviewBuyNow")?.addEventListener("click", () => {
        HM.pages.cart.addToCart(product, HM.state.overviewQty, { selectOnly: true });
        HM.router.setPage("checkout");
      });
    }
  }

  function bindEvents() {
    document.querySelector("#overviewBackBtn").addEventListener("click", () => {
      HM.router.setPage(HM.state.overviewReturnPage || "products");
    });
  }

  HM.pages.productOverview = {
    open,
    render,
    bindEvents,
  };
})();
