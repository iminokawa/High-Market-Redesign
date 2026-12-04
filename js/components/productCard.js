/**
 * Reusable High Fidelity product card markup, Favorites system, grid rendering,
 * filter-pill updates, and shared click/keyboard handlers for product grids.
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});

  const HEART_ICON_MARKUP = `
    <span class="fav-icon-stack" aria-hidden="true">
      <img class="fav-icon-outline" src="assets/figma/favorite-border.svg" alt="" />
      <img class="fav-icon-filled" src="assets/figma/favorite.svg" alt="" />
    </span>
  `;

  function isFavorite(productId) {
    return HM.state.favorites.has(productId);
  }

  function syncFavoriteUI() {
    const count = HM.state.favorites.size;
    const navBadge = document.querySelector("#favoritesCount");
    if (navBadge) {
      navBadge.textContent = String(count);
      navBadge.hidden = count === 0;
    }

    document.querySelectorAll("[data-favorite]").forEach((btn) => {
      const active = isFavorite(btn.dataset.favorite);
      btn.classList.toggle("is-favorited", active);
      btn.setAttribute("aria-pressed", String(active));
      const labelEl = btn.querySelector(".favorite-btn-label");
      if (labelEl) {
        labelEl.textContent = active ? "Favorited" : "Favorite";
      }
    });
  }

  function toggleFavorite(productId) {
    const product = HM.catalog.productById.get(productId);
    if (!product) return false;

    let added = false;
    if (HM.state.favorites.has(productId)) {
      HM.state.favorites.delete(productId);
      HM.utils.showToast("Removed from Favorites");
    } else {
      HM.state.favorites.add(productId);
      added = true;
      HM.utils.showToast("Added to Favorites");
    }

    HM.saveSession();
    syncFavoriteUI();

    if (HM.state.page === "favorites") {
      renderFavoritesPage();
    }

    return added;
  }

  function renderFavoritesPage() {
    const favProducts = [...HM.state.favorites]
      .map((id) => HM.catalog.productById.get(id))
      .filter(Boolean);

    const countEl = document.querySelector("#favoritesPageCount");
    if (countEl) {
      countEl.textContent =
        favProducts.length === 1
          ? "1 saved item"
          : `${favProducts.length} saved items`;
    }

    const grid = document.querySelector("#favoritesGrid");
    const empty = document.querySelector("#favoritesEmpty");
    if (!grid || !empty) return;

    grid.innerHTML = favProducts.map(createMarkup).join("");
    grid.hidden = favProducts.length === 0;
    empty.hidden = favProducts.length > 0;
  }

  function createThumbnailMarkup(product, extraClass = "") {
    const { escapeHtml } = HM.utils;
    if (product.image) {
      const cardClass = product.isCard ? "product-photo--card" : "";
      return `<img class="product-photo ${cardClass} ${extraClass}" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" />`;
    }

    const isBooster = /(?:booster pack|play booster|collector booster)/i.test(product.name);
    const packFormatClass = product.section === "packs"
      ? `product-box--${isBooster ? "booster" : "box"}`
      : "";

    return `
      <div class="product-box ${escapeHtml(product.color || "green")} ${packFormatClass}">
        <span class="box-brand">HIGH MARKET <b>✳</b></span>
        <span class="box-mark">${escapeHtml(product.mark || "✦")}</span>
        <span class="box-title">${escapeHtml(product.tag || "HIGH MARKET")}</span>
      </div>
    `;
  }

  function createMarkup(product) {
    const { escapeHtml, formatPeso, getRarityTier } = HM.utils;
    const finishText = product.section === "singles" ? ` · ${product.foil ? "Foil" : "Non-foil"}` : "";
    const gameLabel =
      product.game === "accessories"
        ? "Accessories"
        : HM.GAMES[product.game]?.short || "High Market";

    const rarityBadge = product.rarity
      ? `<span class="rarity-badge rarity-badge--${getRarityTier(product.rarity)}">${escapeHtml(product.rarity)}</span>`
      : "";

    const discountPercent =
      product.discountLabel ||
      (product.originalPrice
        ? `${Math.round((1 - product.price / product.originalPrice) * 100)}% OFF`
        : "");

    const badgeMarkup = discountPercent
      ? `<span class="discount-badge">${escapeHtml(discountPercent)}</span>`
      : "";

    const favorited = isFavorite(product.id);

    const priceMarkup = product.originalPrice
      ? `
        <span class="product-prices">
          <del>${formatPeso(product.originalPrice)}</del>
          <strong>${formatPeso(product.price)}</strong>
        </span>
      `
      : `<strong class="product-price-regular">${formatPeso(product.price)}</strong>`;

    const isPreorder = product.section === "preorders";
    const queuedPreorderQty = isPreorder ? HM.state.preorderBag?.get(product.id)?.quantity || 0 : 0;
    const releaseMeta =
      isPreorder && product.releaseDate
        ? `<span class="preorder-release-chip">Est. Release: ${escapeHtml(product.releaseDate)}</span>`
        : "";

    const actionButtonMarkup = isPreorder
      ? `
        <button
          type="button"
          class="preorder-card-btn ${queuedPreorderQty > 0 ? "is-queued" : ""}"
          data-preorder="${escapeHtml(product.id)}"
          aria-label="Add ${escapeHtml(product.name)} to Pre-Order"
        >
          ${queuedPreorderQty > 0 ? `Queued ×${queuedPreorderQty} +` : "+ Pre-Order"}
        </button>
      `
      : `
        <button
          type="button"
          class="add-button"
          data-add="${escapeHtml(product.id)}"
          aria-label="Add ${escapeHtml(product.name)} to cart"
        >
          <img class="cart-icon-dark" src="assets/figma/add-shopping-cart.svg" alt="" />
          <img class="cart-icon-yellow" src="assets/figma/add-shopping-cart-yellow.svg" alt="" />
        </button>
      `;

    return `
      <article
        class="product-card product-card--${escapeHtml(product.section)}"
        data-product="${escapeHtml(product.id)}"
        tabindex="0"
        aria-label="View ${escapeHtml(product.name)}"
      >
        <button
          type="button"
          class="favorite-btn ${favorited ? "is-favorited" : ""}"
          data-favorite="${escapeHtml(product.id)}"
          aria-pressed="${favorited}"
          aria-label="${favorited ? "Remove from favorites" : "Add to favorites"}: ${escapeHtml(product.name)}"
        >
          ${HEART_ICON_MARKUP}
        </button>
        ${badgeMarkup}
        <div class="product-image">
          ${createThumbnailMarkup(product)}
        </div>
        <div class="product-info">
          <span class="product-category">
            ${escapeHtml(gameLabel)} · ${escapeHtml(product.type || product.tag)}${finishText}
          </span>
          ${rarityBadge}
          ${releaseMeta}
          <h2>${escapeHtml(product.name)}</h2>
          <div class="product-bottom">
            ${priceMarkup}
            ${actionButtonMarkup}
          </div>
        </div>
      </article>
    `;
  }

  function renderGrid(gridId, items, emptyId) {
    const grid = document.querySelector(`#${gridId}`);
    const emptyMessage = emptyId ? document.querySelector(`#${emptyId}`) : null;
    if (!grid) return;

    grid.innerHTML = items.map(createMarkup).join("");
    grid.hidden = items.length === 0;

    if (emptyMessage) {
      emptyMessage.hidden = items.length > 0;
    }
  }

  function updateFilterNav(navId, selectedValue, dataAttr = "game") {
    document.querySelectorAll(`#${navId} [data-${dataAttr}]`).forEach((button) => {
      const isSelected = button.dataset[dataAttr] === selectedValue;
      button.classList.toggle("selected", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });
  }

  function handleGridClick(event) {
    const favoriteBtn = event.target.closest("[data-favorite]");
    if (favoriteBtn) {
      event.stopPropagation();
      toggleFavorite(favoriteBtn.dataset.favorite);
      return;
    }

    const preorderBtn = event.target.closest("[data-preorder]");
    if (preorderBtn) {
      event.stopPropagation();
      const product = HM.catalog.productById.get(preorderBtn.dataset.preorder);
      if (product) {
        if (HM.state.page === "preorders") {
          HM.pages.checkout.addToPreorderBag(product, 1);
        } else {
          HM.pages.checkout.openPreorderReserve(product, 1);
        }
      }
      return;
    }

    const addButton = event.target.closest("[data-add]");
    if (addButton) {
      event.stopPropagation();
      const product = HM.catalog.productById.get(addButton.dataset.add);
      if (product) HM.pages.cart.addToCart(product, 1);
      return;
    }

    const card = event.target.closest("[data-product]");
    if (card) {
      HM.pages.productOverview.open(card.dataset.product, HM.state.page);
    }
  }

  function handleGridKeydown(event) {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches("[data-product]")) {
      event.preventDefault();
      HM.pages.productOverview.open(event.target.dataset.product, HM.state.page);
    }
  }

  function bindGridEvents(gridId) {
    const grid = document.querySelector(`#${gridId}`);
    if (!grid) return;

    grid.addEventListener("click", handleGridClick);
    grid.addEventListener("keydown", handleGridKeydown);
  }

  HM.favorites = {
    HEART_ICON_MARKUP,
    isFavorite,
    toggle: toggleFavorite,
    syncUI: syncFavoriteUI,
    renderPage: renderFavoritesPage,
  };

  HM.productCard = {
    createThumbnailMarkup,
    createMarkup,
    renderGrid,
    updateFilterNav,
    handleGridClick,
    handleGridKeydown,
    bindGridEvents,
  };
})();
