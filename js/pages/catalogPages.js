/**
 * Product catalog pages (High Fidelity v2 + v1 features):
 * Products (unified), Pre-Orders, Limited Offers, Singles, Packs & Boxes, Accessories.
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});
  HM.pages = HM.pages || {};

  function getSearchQuery() {
    return HM.utils.normalizeSearchText(HM.state.searchQuery || "");
  }

  function matchesQuery(product, query) {
    if (!query) return true;
    const gameName = HM.GAMES[product.game]?.name || product.game || "";
    const gameShort = HM.GAMES[product.game]?.short || "";
    const haystack = HM.utils.normalizeSearchText(
      `${product.name} ${gameName} ${gameShort} ${product.game || ""} ${product.type || ""} ${product.tag || ""}`
    );
    return haystack.includes(query);
  }

  function formatRangeText(total, startIndex, shownCount) {
    if (total === 0) return "showing 0 of 0";
    return `showing ${startIndex + 1}-${startIndex + shownCount} of ${total}`;
  }

  // ---------------------------------------------------------------------------
  // 1. Unified Products (Figma 18:83)
  // ---------------------------------------------------------------------------

  function renderProducts() {
    const { state } = HM;
    const query = getSearchQuery();

    const filtered = HM.catalog.storefrontProducts.filter((product) => {
      const gameMatch =
        state.productsGame === "all" ||
        (state.productsGame === "sale"
          ? Boolean(product.originalPrice)
          : product.game === state.productsGame);
      return gameMatch && matchesQuery(product, query);
    });

    const sortOrder = document.querySelector("#productsSort").value;
    const visible = HM.utils.sortProducts(filtered, sortOrder);

    const perPage = HM.CONFIG.itemsPerPage;
    const pageCount = Math.max(1, Math.ceil(visible.length / perPage));
    state.productsPage = Math.min(state.productsPage, pageCount);

    const startIndex = (state.productsPage - 1) * perPage;
    const pageItems = visible.slice(startIndex, startIndex + perPage);

    document.querySelector("#productsCount").textContent = formatRangeText(
      visible.length,
      startIndex,
      pageItems.length
    );

    HM.productCard.updateFilterNav("productsGameNav", state.productsGame, "game");
    HM.productCard.renderGrid("productsGrid", pageItems, "productsEmpty");

    const pagination = document.querySelector("#productsPagination");
    pagination.innerHTML =
      pageCount > 1
        ? `
          <button type="button" data-products-page="${state.productsPage - 1}" ${state.productsPage === 1 ? "disabled" : ""}>
            Previous
          </button>
          <span>Page ${state.productsPage} of ${pageCount}</span>
          <button type="button" data-products-page="${state.productsPage + 1}" ${state.productsPage === pageCount ? "disabled" : ""}>
            Next
          </button>
        `
        : "";
  }

  // ---------------------------------------------------------------------------
  // 2. Pre-Orders (Figma 45:3330)
  // ---------------------------------------------------------------------------

  function renderPreorders() {
    const { state } = HM;
    const query = getSearchQuery();

    const filtered = HM.catalog.preorders.filter((product) => {
      const gameMatch = state.preorderGame === "all" || product.game === state.preorderGame;
      return gameMatch && matchesQuery(product, query);
    });

    const sortOrder = document.querySelector("#preordersSort").value;
    const visible = HM.utils.sortProducts(filtered, sortOrder);

    document.querySelector("#preordersCount").textContent = formatRangeText(
      visible.length,
      0,
      visible.length
    );

    HM.productCard.updateFilterNav("preordersGameNav", state.preorderGame, "game");
    HM.productCard.renderGrid("preordersGrid", visible, "preordersEmpty");
    HM.pages.checkout?.syncPreorderQueueUI?.();
  }

  // ---------------------------------------------------------------------------
  // 3. Singles (v1 Preserved with Colors/Elements/Inks/Domains & Finish)
  // ---------------------------------------------------------------------------

  function renderSinglesFilters() {
    const { escapeHtml } = HM.utils;
    const { state } = HM;
    const container = document.querySelector("#singlesFilters");

    if (state.singleGame === "all") {
      container.innerHTML =
        '<span class="filter-hint">Choose a game above to filter singles by color, element, ink, domain, and foil finish.</span>';
      return;
    }

    const gameInfo = HM.GAMES[state.singleGame];
    const typeCheckboxes = gameInfo.types
      .map(
        (type) => `
          <label>
            <input
              type="checkbox"
              data-single-type="${escapeHtml(type)}"
              ${state.singleTypes.has(type) ? "checked" : ""}
            />
            <span>${escapeHtml(type)}</span>
          </label>
        `
      )
      .join("");

    const finishCheckboxes = HM.CONFIG.defaultFinishes
      .map(
        (finish) => `
          <label>
            <input
              type="checkbox"
              data-finish="${finish}"
              ${state.singleFinish.has(finish) ? "checked" : ""}
            />
            <span>${finish}</span>
          </label>
        `
      )
      .join("");

    container.innerHTML = `
      <fieldset class="filter-fieldset">
        <legend>${escapeHtml(gameInfo.filterLabel)}</legend>
        ${typeCheckboxes}
      </fieldset>
      <fieldset class="filter-fieldset finish-filters">
        <legend>Finish</legend>
        ${finishCheckboxes}
      </fieldset>
    `;
  }

  function renderSingles() {
    const { state } = HM;
    const query = getSearchQuery();

    const filtered = HM.catalog.singles.filter((product) => {
      const gameMatch = state.singleGame === "all" || product.game === state.singleGame;
      const typeMatch = state.singleTypes.size === 0 || state.singleTypes.has(product.type);
      const finishLabel = product.foil ? "Foil" : "Non-foil";
      const finishMatch = state.singleFinish.size === 0 || state.singleFinish.has(finishLabel);
      return gameMatch && typeMatch && finishMatch && matchesQuery(product, query);
    });

    const sortOrder = document.querySelector("#singlesSort").value;
    const visible = HM.utils.sortProducts(filtered, sortOrder);

    document.querySelector("#singlesCount").textContent = formatRangeText(
      visible.length,
      0,
      visible.length
    );

    HM.productCard.updateFilterNav("singlesGameNav", state.singleGame, "game");
    renderSinglesFilters();
    HM.productCard.renderGrid("singlesGrid", visible, "singlesEmpty");
  }

  // ---------------------------------------------------------------------------
  // 5. Packs & Boxes (v1 Preserved with Pagination)
  // ---------------------------------------------------------------------------

  function renderPacks() {
    const { state } = HM;
    const query = getSearchQuery();

    const filtered = HM.catalog.packs.filter((product) => {
      const gameMatch = state.packGame === "all" || product.game === state.packGame;
      return gameMatch && matchesQuery(product, query);
    });

    const sortOrder = document.querySelector("#packsSort").value;
    const visible = HM.utils.sortProducts(filtered, sortOrder);

    const perPage = HM.CONFIG.packsPerPage;
    const pageCount = Math.max(1, Math.ceil(visible.length / perPage));
    state.packPage = Math.min(state.packPage, pageCount);

    const startIndex = (state.packPage - 1) * perPage;
    const pageItems = visible.slice(startIndex, startIndex + perPage);

    document.querySelector("#packsCount").textContent = formatRangeText(
      visible.length,
      startIndex,
      pageItems.length
    );

    HM.productCard.updateFilterNav("packsGameNav", state.packGame, "game");
    HM.productCard.renderGrid("packsGrid", pageItems, "packsEmpty");

    const pagination = document.querySelector("#packsPagination");
    pagination.innerHTML =
      pageCount > 1
        ? `
          <button type="button" data-pack-page="${state.packPage - 1}" ${state.packPage === 1 ? "disabled" : ""}>
            Previous
          </button>
          <span>Page ${state.packPage} of ${pageCount}</span>
          <button type="button" data-pack-page="${state.packPage + 1}" ${state.packPage === pageCount ? "disabled" : ""}>
            Next
          </button>
        `
        : "";
  }

  // ---------------------------------------------------------------------------
  // 6. Accessories (v1 Preserved)
  // ---------------------------------------------------------------------------

  function renderAccessories() {
    const { state } = HM;
    const query = getSearchQuery();

    const filtered = HM.catalog.accessories.filter((product) => {
      const typeMatch = state.accessoryType === "all" || product.type === state.accessoryType;
      return typeMatch && matchesQuery(product, query);
    });

    const sortOrder = document.querySelector("#accessoriesSort").value;
    const visible = HM.utils.sortProducts(filtered, sortOrder);

    document.querySelector("#accessoriesCount").textContent = formatRangeText(
      visible.length,
      0,
      visible.length
    );

    HM.productCard.renderGrid("accessoriesGrid", visible, "accessoriesEmpty");
    HM.productCard.updateFilterNav("accessoryTypeNav", state.accessoryType, "type");
  }

  function renderActiveCatalog() {
    renderProducts();
    renderPreorders();
    renderSingles();
    renderPacks();
    renderAccessories();
  }

  // ---------------------------------------------------------------------------
  // Custom High Market Themed Dropdowns (Sort By + Sell Your Cards selects)
  // Matches Singles dropdown: Figma chevron SVG, hover-to-open, fade/scale menu
  // ---------------------------------------------------------------------------

  function initCustomDropdowns() {
    const { escapeHtml } = HM.utils;
    const controls = [...document.querySelectorAll(".sort-control, .hm-dropdown")];

    function closeAll(except = null) {
      controls.forEach((ctrl) => {
        if (ctrl === except) return;
        ctrl.classList.remove("open");
        const trigger = ctrl.querySelector(".sort-trigger");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      });
    }

    controls.forEach((control) => {
      const select = control.querySelector("select");
      if (!select || control.dataset.enhanced) return;
      control.dataset.enhanced = "true";

      const isSort = control.classList.contains("sort-control");

      select.classList.add("sr-only-select");
      select.setAttribute("tabindex", "-1");
      select.setAttribute("aria-hidden", "true");

      const options = [...select.options].map((opt) => ({
        value: opt.value,
        label: opt.textContent.trim(),
      }));

      // Remove raw "Sort by:" text nodes inside .sort-control so trigger renders it cleanly
      if (isSort) {
        [...control.childNodes].forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) node.remove();
        });
      }

      const currentLabel =
        options.find((opt) => opt.value === select.value)?.label || options[0]?.label || "";

      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "sort-trigger";
      trigger.setAttribute("aria-haspopup", "listbox");
      trigger.setAttribute("aria-expanded", "false");
      trigger.innerHTML = isSort
        ? `
          <span class="sort-prefix">Sort by:</span>
          <span class="sort-current">${escapeHtml(currentLabel)}</span>
          <img class="sort-chevron" src="assets/figma/expand-more.svg" alt="" />
        `
        : `
          <span class="sort-current">${escapeHtml(currentLabel)}</span>
          <img class="sort-chevron" src="assets/figma/expand-more.svg" alt="" />
        `;

      const menu = document.createElement("div");
      menu.className = "sort-menu";
      menu.setAttribute("role", "listbox");
      menu.innerHTML = options
        .map(
          (opt) => `
            <button
              type="button"
              class="sort-option ${opt.value === select.value ? "selected" : ""}"
              role="option"
              aria-selected="${opt.value === select.value}"
              data-value="${escapeHtml(opt.value)}"
            >
              <span>${escapeHtml(opt.label)}</span>
              <span class="sort-check" aria-hidden="true">✓</span>
            </button>
          `
        )
        .join("");

      control.appendChild(trigger);
      control.appendChild(menu);

      function syncDisplay() {
        const activeOpt = options.find((opt) => opt.value === select.value) || options[0];
        trigger.querySelector(".sort-current").textContent = activeOpt?.label || "";
        menu.querySelectorAll(".sort-option").forEach((btn) => {
          const isSel = btn.dataset.value === select.value;
          btn.classList.toggle("selected", isSel);
          btn.setAttribute("aria-selected", String(isSel));
        });
      }

      // Hover-to-open & leave-to-close on fine-pointer desktop devices only (never sticky on touch)
      const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      control.addEventListener("mouseenter", () => {
        if (!canHover()) return;
        closeAll(control);
        control.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
      });

      control.addEventListener("mouseleave", () => {
        if (!canHover()) return;
        control.classList.remove("open");
        trigger.setAttribute("aria-expanded", "false");
      });

      // Click toggle for touch/keyboard users
      trigger.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const willOpen = !control.classList.contains("open");
        closeAll(control);
        control.classList.toggle("open", willOpen);
        trigger.setAttribute("aria-expanded", String(willOpen));
      });

      menu.addEventListener("click", (event) => {
        const optionBtn = event.target.closest(".sort-option");
        if (!optionBtn) return;
        event.preventDefault();
        event.stopPropagation();

        select.value = optionBtn.dataset.value;
        syncDisplay();

        control.classList.remove("open");
        trigger.setAttribute("aria-expanded", "false");
        if (document.activeElement && control.contains(document.activeElement)) {
          document.activeElement.blur();
        }
        select.dispatchEvent(new Event("change", { bubbles: true }));
      });

      // Keep UI in sync if parent form is reset (e.g. Trade-In form after adding a card)
      const parentForm = select.closest("form");
      if (parentForm) {
        parentForm.addEventListener("reset", () => {
          setTimeout(syncDisplay, 0);
        });
      }
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest(".sort-control, .hm-dropdown")) {
        closeAll();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeAll();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Event Bindings
  // ---------------------------------------------------------------------------

  function bindEvents() {
    const { state } = HM;
    initCustomDropdowns();

    // Unified Figma Search Bar
    const searchForm = document.querySelector("#globalSearchForm");
    const searchInput = document.querySelector("#globalSearchInput");
    const catalogPages = new Set([
      "products",
      "preorders",
      "singles",
      "packs",
      "accessories",
    ]);

    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      state.searchQuery = searchInput.value;
      state.productsPage = 1;
      state.packPage = 1;
      if (!catalogPages.has(state.page)) {
        HM.router.setPage("products");
      } else {
        renderActiveCatalog();
      }
    });

    searchInput.addEventListener("input", () => {
      state.searchQuery = searchInput.value;
      state.productsPage = 1;
      state.packPage = 1;
      renderActiveCatalog();
    });

    // Products (Unified)
    document.querySelector("#productsGameNav").addEventListener("click", (event) => {
      const button = event.target.closest("[data-game]");
      if (!button) return;
      state.productsGame = button.dataset.game;
      state.productsPage = 1;
      renderProducts();
    });

    document.querySelector("#productsSort").addEventListener("change", renderProducts);
    HM.productCard.bindGridEvents("productsGrid");

    document.querySelector("#productsPagination").addEventListener("click", (event) => {
      const button = event.target.closest("[data-products-page]");
      if (!button || button.disabled) return;
      state.productsPage = Number(button.dataset.productsPage);
      renderProducts();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Pre-Orders
    document.querySelector("#preordersGameNav").addEventListener("click", (event) => {
      const button = event.target.closest("[data-game]");
      if (!button) return;
      state.preorderGame = button.dataset.game;
      renderPreorders();
    });
    document.querySelector("#preordersSort").addEventListener("change", renderPreorders);
    HM.productCard.bindGridEvents("preordersGrid");

    // Singles
    document.querySelector("#singlesGameNav").addEventListener("click", (event) => {
      const button = event.target.closest("[data-game]");
      if (!button) return;
      state.singleGame = button.dataset.game;
      state.singleTypes.clear();
      state.singleFinish = new Set(HM.CONFIG.defaultFinishes);
      document.querySelector("#singlesTitle").textContent = HM.utils.getCategoryTitle(state.singleGame);
      renderSingles();
    });

    document.querySelector("#singlesFilters").addEventListener("change", (event) => {
      if (event.target.matches("[data-single-type]")) {
        const type = event.target.dataset.singleType;
        if (event.target.checked) state.singleTypes.add(type);
        else state.singleTypes.delete(type);
      }

      if (event.target.matches("[data-finish]")) {
        const finish = event.target.dataset.finish;
        if (event.target.checked) state.singleFinish.add(finish);
        else state.singleFinish.delete(finish);
      }

      renderSingles();
    });

    document.querySelector("#singlesSort").addEventListener("change", renderSingles);
    HM.productCard.bindGridEvents("singlesGrid");

    // Packs & Boxes
    document.querySelector("#packsGameNav").addEventListener("click", (event) => {
      const button = event.target.closest("[data-game]");
      if (!button) return;
      state.packGame = button.dataset.game;
      state.packPage = 1;
      renderPacks();
    });
    document.querySelector("#packsSort").addEventListener("change", renderPacks);
    HM.productCard.bindGridEvents("packsGrid");

    document.querySelector("#packsPagination").addEventListener("click", (event) => {
      const button = event.target.closest("[data-pack-page]");
      if (!button || button.disabled) return;
      state.packPage = Number(button.dataset.packPage);
      renderPacks();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Accessories
    document.querySelector("#accessoryTypeNav").addEventListener("click", (event) => {
      const button = event.target.closest("[data-type]");
      if (!button) return;
      state.accessoryType = button.dataset.type;
      renderAccessories();
    });
    document.querySelector("#accessoriesSort").addEventListener("change", renderAccessories);
    HM.productCard.bindGridEvents("accessoriesGrid");
  }

  HM.pages.catalog = {
    renderProducts,
    renderPreorders,
    renderSingles,
    renderPacks,
    renderAccessories,
    renderActiveCatalog,
    bindEvents,
  };
})();
