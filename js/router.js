/**
 * Client-side view router with clean per-page URLs, browser Back/Forward support,
 * header/command-bar visibility per Figma screen, and Singles dropdown controls.
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});

  // Auth & focused flow screens render centered on the #f8fafc canvas without the header/footer
  const AUTH_PAGES = new Set([
    "login",
    "signup",
    "enterName",
    "createPassword",
    "forgotPassword",
    "welcome",
    "processingOrder",
  ]);

  // Pages that require an active signed-in session
  const PROTECTED_PAGES = new Set(["checkout", "shipping", "cardSetup", "preorderReserve"]);

  // Storefront pages display the Search Box + My Cart + Category Pills bar
  const COMMAND_BAR_PAGES = new Set([
    "home",
    "products",
    "preorders",
    "favorites",
    "singles",
    "packs",
    "accessories",
    "sell",
    "events",
  ]);

  const PAGE_PATHS = {
    home: "/",
    products: "/products",
    preorders: "/preorders",
    singles: "/singles",
    packs: "/packs",
    accessories: "/accessories",
    sell: "/sell",
    events: "/events",
    favorites: "/favorites",
    productOverview: "/product",
    cart: "/cart",
    checkout: "/checkout",
    shipping: "/shipping",
    cardSetup: "/payment-card",
    preorderReserve: "/preorder",
    processingOrder: "/processing",
    orderPlaced: "/order-placed",
    account: "/account",
    login: "/login",
    signup: "/signup",
    enterName: "/signup-name",
    createPassword: "/signup-password",
    forgotPassword: "/reset-password",
    welcome: "/welcome",
  };

  const PATH_TO_PAGE = Object.fromEntries(
    Object.entries(PAGE_PATHS).map(([page, routePath]) => [routePath, page])
  );

  const PAGE_TITLES = {
    home: "High Market",
    products: "Products — High Market",
    preorders: "Pre-Orders — High Market",
    singles: "Singles — High Market",
    packs: "Packs & Boxes — High Market",
    accessories: "Accessories — High Market",
    sell: "Sell Your Cards — High Market",
    events: "Events — High Market",
    favorites: "Favorites — High Market",
    productOverview: "Product Overview — High Market",
    cart: "My Cart — High Market",
    checkout: "Checkout — High Market",
    shipping: "Shipping Details — High Market",
    cardSetup: "Add Payment Card — High Market",
    preorderReserve: "Reserve Pre-Order — High Market",
    processingOrder: "Processing Order — High Market",
    orderPlaced: "Order Confirmed — High Market",
    account: "Account Details — High Market",
    login: "Log In — High Market",
    signup: "Sign Up — High Market",
    enterName: "Complete Profile — High Market",
    createPassword: "Create Password — High Market",
    forgotPassword: "Reset Password — High Market",
    welcome: "Welcome — High Market",
  };

  const canUseHistoryPaths =
    window.location.protocol === "http:" || window.location.protocol === "https:";

  function buildUrlForPage(page, game = "all") {
    const basePath = PAGE_PATHS[page] || "/";
    const params = new URLSearchParams();

    if (page === "singles" && game && game !== "all") {
      params.set("game", game);
    } else if (page === "productOverview" && HM.state.overviewProductId) {
      params.set("id", HM.state.overviewProductId);
    }

    const qs = params.toString();
    const route = qs ? `${basePath}?${qs}` : basePath;
    return canUseHistoryPaths ? route : `#${route}`;
  }

  function syncUrl(page, game = "all", { replace = false } = {}) {
    if (page === "processingOrder") return;

    const targetUrl = buildUrlForPage(page, game);
    try {
      if (canUseHistoryPaths) {
        const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        if (current !== targetUrl) {
          const method = replace ? "replaceState" : "pushState";
          window.history[method]({ page, game, productId: HM.state.overviewProductId }, "", targetUrl);
        }
      } else {
        if (window.location.hash !== targetUrl) {
          if (replace) {
            window.history.replaceState({ page, game }, "", targetUrl);
          } else {
            window.location.hash = targetUrl;
          }
        }
      }
    } catch {
      // Ignore history API restrictions in sandboxed environments
    }

    if (page === "productOverview") {
      const product = HM.catalog?.productById?.get(HM.state.overviewProductId);
      document.title = product ? `${product.name} — High Market` : PAGE_TITLES.productOverview;
    } else {
      document.title = PAGE_TITLES[page] || "High Market";
    }
  }

  function parseRouteFromLocation() {
    let routePath = "/";
    let queryString = "";

    if (canUseHistoryPaths) {
      routePath = window.location.pathname || "/";
      queryString = window.location.search || "";
      // Also support legacy hash anchors like #bankDetailsSection on Account
      const hash = (window.location.hash || "").replace(/^#/, "");
      if (routePath === "/" && hash && !hash.startsWith("/")) {
        if (hash === "bankDetailsSection" || hash === "purchaseHistorySection" || hash === "accountProfileSection") {
          return { page: HM.state.user ? "account" : "home", game: "all", sectionAnchor: hash };
        }
        if (PAGE_PATHS[hash]) {
          return { page: hash, game: "all" };
        }
      }
    } else {
      const hashRoute = (window.location.hash || "").replace(/^#/, "");
      if (hashRoute.startsWith("/")) {
        const [p, q] = hashRoute.split("?");
        routePath = p || "/";
        queryString = q ? `?${q}` : "";
      }
    }

    const cleanPath = routePath.length > 1 ? routePath.replace(/\/+$/, "") : routePath;
    const params = new URLSearchParams(queryString);
    const page = PATH_TO_PAGE[cleanPath] || "home";

    if (page === "productOverview") {
      const id = params.get("id");
      if (id && HM.catalog?.productById?.has(id)) {
        HM.state.overviewProductId = id;
      }
    }

    return {
      page,
      game: params.get("game") || "all",
    };
  }

  function positionSinglesMenu() {
    const dropdown = document.querySelector(".nav-dropdown");
    const menu = document.querySelector("#singlesMenu");
    if (!dropdown || !menu) return;

    menu.classList.remove("align-right");
    menu.style.left = "";
    menu.style.right = "";

    const rect = dropdown.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const pad = 12;
    const menuWidth = Math.min(menu.offsetWidth || 215, viewportWidth - pad * 2);

    if (rect.left + menuWidth > viewportWidth - pad) {
      if (rect.right - menuWidth >= pad) {
        menu.classList.add("align-right");
      } else {
        const clampedLeft = Math.max(pad - rect.left, viewportWidth - pad - menuWidth - rect.left);
        menu.style.left = `${Math.round(clampedLeft)}px`;
        menu.style.right = "auto";
      }
    }
  }

  function openSinglesMenu() {
    document.querySelector(".nav-dropdown")?.classList.add("open");
    const menu = document.querySelector("#singlesMenu");
    menu?.classList.add("open");
    document.querySelector("#singlesMenuButton")?.setAttribute("aria-expanded", "true");
    positionSinglesMenu();
  }

  function closeSinglesMenu() {
    const dropdown = document.querySelector(".nav-dropdown");
    dropdown?.classList.remove("open");
    document.querySelector("#singlesMenu")?.classList.remove("open");
    document.querySelector("#singlesMenuButton")?.setAttribute("aria-expanded", "false");
    if (document.activeElement && dropdown && dropdown.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  }

  function setPage(page, game = "all", options = {}) {
    const { skipHistory = false, replaceHistory = false } = options;

    if (PROTECTED_PAGES.has(page) && !HM.state.user) {
      HM.state.postAuthRedirect = page;
      HM.utils.showToast(
        page === "preorderReserve"
          ? "Please log in to reserve your Pre-Order."
          : "Please log in to continue to Checkout."
      );
      page = "login";
    } else if (page === "checkout" && HM.state.user && !HM.addresses.hasCompleteShipping()) {
      HM.state.postShippingRedirect = "checkout";
      HM.state.shippingReturnPage = "cart";
      HM.state.editingAddressId = "";
      HM.utils.showToast("Please add your shipping address and phone number first.");
      page = "shipping";
    } else if (page === "account" && !HM.state.user) {
      page = "login";
    }

    if (page !== "processingOrder" && HM.pages?.checkout?.cancelProcessing) {
      HM.pages.checkout.cancelProcessing();
    }

    HM.state.page = page;

    const isAuth = AUTH_PAGES.has(page);
    if (!isAuth) {
      HM.state.postAuthRedirect = "";
    }
    if (!isAuth && page !== "shipping") {
      HM.state.postShippingRedirect = "";
    }
    const showCommandBar = COMMAND_BAR_PAGES.has(page);

    document.body.classList.toggle("auth-mode", isAuth);
    document.querySelector("#siteHeader").hidden = isAuth;
    document.querySelector("#siteFooter").hidden = isAuth;
    document.querySelector("#storeCommandBar").hidden = !showCommandBar;

    const floatingCartBtn = document.querySelector("#floatingCartBtn");
    if (floatingCartBtn) {
      floatingCartBtn.hidden = page !== "productOverview";
    }

    // Toggle visible page section
    document.querySelectorAll(".page-view").forEach((view) => {
      view.hidden = view.id !== `${page}View`;
    });

    // Update active pill outline in primary navigation
    document.querySelectorAll(".nav-button[data-page]").forEach((button) => {
      const isActive =
        button.dataset.page === page &&
        (page !== "singles" || button.id === "singlesMenuButton");
      button.classList.toggle("active", isActive);
    });

    closeSinglesMenu();
    HM.pages.auth.closeAccountPopover();

    // Render target view
    if (page === "home") {
      HM.pages.home.render();
    } else if (page === "products") {
      HM.pages.catalog.renderProducts();
    } else if (page === "preorders") {
      HM.pages.catalog.renderPreorders();
    } else if (page === "favorites") {
      HM.favorites.renderPage();
    } else if (page === "productOverview") {
      HM.pages.productOverview.render();
    } else if (page === "singles") {
      HM.state.singleGame = game;
      HM.state.singleTypes.clear();
      HM.state.singleFinish = new Set(HM.CONFIG.defaultFinishes);
      document.querySelector("#singlesTitle").textContent = HM.utils.getCategoryTitle(game);
      HM.pages.catalog.renderSingles();
    } else if (page === "packs") {
      HM.pages.catalog.renderPacks();
    } else if (page === "accessories") {
      HM.pages.catalog.renderAccessories();
    } else if (page === "cart") {
      HM.pages.cart.render();
    } else if (page === "events") {
      HM.pages.events.render();
    } else if (page === "shipping") {
      HM.pages.checkout.renderShipping();
    } else if (page === "cardSetup") {
      HM.pages.checkout.renderCardSetup();
    } else if (page === "preorderReserve") {
      HM.pages.checkout.renderPreorderReserve();
    } else if (page === "checkout") {
      HM.pages.checkout.renderCheckout();
    } else if (page === "account") {
      HM.pages.auth.renderAccount();
    } else if (page === "login") {
      HM.pages.auth.renderLogin();
    } else if (page === "forgotPassword") {
      HM.pages.auth.renderResetPassword();
    } else if (page === "welcome") {
      HM.pages.auth.renderWelcome();
    }

    if (!skipHistory) {
      syncUrl(page, game, { replace: replaceHistory });
    } else if (page === "productOverview") {
      const product = HM.catalog?.productById?.get(HM.state.overviewProductId);
      document.title = product ? `${product.name} — High Market` : PAGE_TITLES.productOverview;
    } else {
      document.title = PAGE_TITLES[page] || "High Market";
    }

    window.scrollTo({ top: 0, behavior: "auto" });
    if (typeof HM.resetHeaderScroll === "function") {
      HM.resetHeaderScroll();
    }
  }

  function initRoute() {
    const initial = parseRouteFromLocation();
    const safePage =
      initial.page === "processingOrder" || initial.page === "orderPlaced"
        ? "home"
        : initial.page;
    setPage(safePage, initial.game, { replaceHistory: true });

    if (initial.sectionAnchor && safePage === "account") {
      const target = document.getElementById(initial.sectionAnchor);
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      }
    }
  }

  function bindEvents() {
    document.addEventListener("click", (event) => {
      // Smooth-scroll Account Details quick-jump pills without polluting the URL with sticky #hash
      const sectionLink = event.target.closest(".account-section-nav a[href^='#']");
      if (sectionLink) {
        event.preventDefault();
        const targetId = sectionLink.getAttribute("href").slice(1);
        const sectionEl = document.getElementById(targetId);
        if (sectionEl) {
          sectionEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }

      const pageButton = event.target.closest("[data-page]");
      if (!pageButton || !pageButton.dataset.page) return;

      if (pageButton.tagName === "A") {
        event.preventDefault();
      }

      if (pageButton.id === "singlesMenuButton") {
        const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
        if (!canHover) {
          event.stopPropagation();
          const menu = document.querySelector("#singlesMenu");
          if (menu?.classList.contains("open")) {
            closeSinglesMenu();
          } else {
            openSinglesMenu();
          }
          return;
        }
        setPage("singles", "all");
        closeSinglesMenu();
        return;
      }

      if (pageButton.dataset.page === "shipping") {
        HM.state.shippingReturnPage = pageButton.dataset.returnPage || "checkout";
      }

      setPage(pageButton.dataset.page, pageButton.dataset.game || "all");
    });

    const canHoverPointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const singlesDropdown = document.querySelector(".nav-dropdown");
    singlesDropdown.addEventListener("mouseenter", () => {
      if (canHoverPointer()) openSinglesMenu();
    });
    singlesDropdown.addEventListener("mouseleave", () => {
      if (canHoverPointer()) closeSinglesMenu();
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest(".nav-dropdown")) {
        closeSinglesMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeSinglesMenu();
      }
    });

    // Browser Back / Forward navigation
    window.addEventListener("popstate", () => {
      const next = parseRouteFromLocation();
      const safePage =
        next.page === "processingOrder" || next.page === "orderPlaced" ? "home" : next.page;
      setPage(safePage, next.game, { skipHistory: true });
    });
  }

  HM.router = {
    setPage,
    initRoute,
    openSinglesMenu,
    closeSinglesMenu,
    bindEvents,
  };
})();
