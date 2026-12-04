/**
 * Shared configuration constants, central application state (v2 High Fidelity),
 * and per-account localStorage isolation (no backend database required).
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});

  const now = new Date();
  const LEGACY_STORAGE_KEY = "high_market_v2_session";
  const ACCOUNTS_STORAGE_KEY = "high_market_v2_accounts";

  const LEGACY_DEMO_ORDER_NUMBERS = new Set(["HM-204918", "HM-198432"]);
  const LEGACY_DEMO_ADDRESS =
    "1016 Anonas Street, Sta. Mesa, Manila, 1016 Metro Manila, Philippines";
  const LEGACY_DEMO_PHONE = "0999 067 9967";
  const LEGACY_DEMO_EMAIL = "delacruz.juan@gmail.com";

  const EMPTY_SHIPPING = {
    name: "",
    email: "",
    phone: "",
    address: "",
  };

  const EMPTY_BANK_DETAILS = {
    bankName: "",
    accountName: "",
    accountNumber: "",
    gcashNumber: "",
    shopeePayNumber: "",
    cardNumber: "",
    cardExpiry: "",
    defaultPaymentMethod: "",
  };

  function normalizeAccountKey(identifier) {
    const raw = String(identifier || "").trim().toLowerCase();
    if (!raw) return "";
    if (raw.includes("@")) return raw;
    const compact = raw.replace(/[\s-]/g, "");
    if (/^\+639\d{9}$/.test(compact)) {
      return `0${compact.slice(3)}`;
    }
    return compact;
  }

  function sanitizeProfileFields(entry) {
    if (!entry || typeof entry !== "object") return { ...EMPTY_SHIPPING };
    const isDemoAddress = (entry.address || "").trim() === LEGACY_DEMO_ADDRESS;
    const isDemoPhone = (entry.phone || "").trim() === LEGACY_DEMO_PHONE;
    const isDemoEmail = (entry.email || "").trim().toLowerCase() === LEGACY_DEMO_EMAIL;
    const isDemoName = (entry.name || "").trim() === "Juan Dela Cruz";

    return {
      name: isDemoName && (isDemoAddress || isDemoEmail) ? "" : (entry.name || "").trim(),
      email: isDemoEmail ? "" : (entry.email || "").trim(),
      phone: isDemoPhone ? "" : (entry.phone || "").trim(),
      address: isDemoAddress ? "" : (entry.address || "").trim(),
    };
  }

  function sanitizeBankDetails(raw) {
    if (!raw || typeof raw !== "object") return { ...EMPTY_BANK_DETAILS };
    const isLegacyDemoBank =
      (raw.bankName || "").trim() === "BDO Unibank" &&
      (raw.accountNumber || "").trim() === "0048 2910 4821";
    if (isLegacyDemoBank) {
      return {
        ...EMPTY_BANK_DETAILS,
        defaultPaymentMethod: (raw.defaultPaymentMethod || "").trim(),
      };
    }

    return {
      bankName: (raw.bankName || "").trim(),
      accountName: (raw.accountName || "").trim(),
      accountNumber: (raw.accountNumber || "").trim(),
      gcashNumber:
        (raw.gcashNumber || "").trim() === LEGACY_DEMO_PHONE
          ? ""
          : (raw.gcashNumber || "").trim(),
      shopeePayNumber:
        (raw.shopeePayNumber || "").trim() === LEGACY_DEMO_PHONE
          ? ""
          : (raw.shopeePayNumber || "").trim(),
      cardNumber:
        (raw.cardNumber || "").trim() === "4532 •••• •••• 8842"
          ? ""
          : (raw.cardNumber || "").trim(),
      cardExpiry:
        (raw.cardNumber || "").trim() === "4532 •••• •••• 8842"
          ? ""
          : (raw.cardExpiry || "").trim(),
      defaultPaymentMethod: (raw.defaultPaymentMethod || "").trim(),
    };
  }

  function sanitizeAddresses(rawList, fallbackShipping) {
    let list = [];
    if (Array.isArray(rawList)) {
      list = rawList
        .map((entry, idx) => {
          const clean = sanitizeProfileFields(entry);
          return {
            id: entry?.id || `addr-${idx + 1}`,
            label: (entry?.label || "Home").trim() || "Home",
            ...clean,
          };
        })
        .filter((entry) => Boolean(entry.address));
    } else if (fallbackShipping?.address) {
      list = [
        {
          id: "addr-1",
          label: "Home",
          ...fallbackShipping,
        },
      ];
    }
    return list;
  }

  function sanitizePurchaseHistory(rawList) {
    return Array.isArray(rawList)
      ? rawList.filter((order) => order && !LEGACY_DEMO_ORDER_NUMBERS.has(order.orderNumber))
      : [];
  }

  function readAccountsStore() {
    try {
      const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && parsed.accounts && typeof parsed.accounts === "object") {
          return {
            activeAccountKey: typeof parsed.activeAccountKey === "string" ? parsed.activeAccountKey : "",
            accounts: parsed.accounts,
          };
        }
      }
    } catch {
      // Ignore storage errors
    }

    // One-time migration from legacy single-session key
    const store = { activeAccountKey: "", accounts: {} };
    try {
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const legacy = JSON.parse(legacyRaw);
        const cleanUser = legacy?.user ? sanitizeProfileFields(legacy.user) : null;
        const key = normalizeAccountKey(cleanUser?.email || cleanUser?.phone || "");
        if (cleanUser && key) {
          const cleanShipping = sanitizeProfileFields(legacy?.shipping);
          const cleanAddresses = sanitizeAddresses(legacy?.savedAddresses, cleanShipping);
          const defaultId =
            cleanAddresses.find((a) => a.id === legacy?.defaultAddressId)?.id ||
            cleanAddresses[0]?.id ||
            "";
          store.accounts[key] = {
            key,
            password: "",
            user: cleanUser,
            savedAddresses: cleanAddresses,
            defaultAddressId: defaultId,
            bankDetails: sanitizeBankDetails(legacy?.bankDetails),
            purchaseHistory: sanitizePurchaseHistory(legacy?.purchaseHistory),
            favorites: Array.isArray(legacy?.favorites) ? legacy.favorites : [],
          };
          store.activeAccountKey = key;
        }
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }

    return store;
  }

  let accountsStore = readAccountsStore();

  function writeAccountsStore() {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accountsStore));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }

  function findAccountRecord(identifier) {
    const key = normalizeAccountKey(identifier);
    if (!key) return null;

    if (accountsStore.accounts[key]) {
      return accountsStore.accounts[key];
    }

    // Fallback: match against any account's saved email or phone
    const records = Object.values(accountsStore.accounts);
    return (
      records.find((acc) => {
        const emailKey = normalizeAccountKey(acc?.user?.email);
        const phoneKey = normalizeAccountKey(acc?.user?.phone);
        return (emailKey && emailKey === key) || (phoneKey && phoneKey === key);
      }) || null
    );
  }

  HM.CONFIG = {
    storeEmail: "ordershighmarketonline@gmail.com",
    storePhone: "0905 441 6117",
    storePickup: {
      branch: "High Market — Cubao",
      address: "2/F Gateway Mall 2, Araneta City, Cubao, Quezon City, Metro Manila",
      hours: "Open Daily · 10:00 AM – 9:00 PM",
    },
    itemsPerPage: 16,
    packsPerPage: 16,
    toastDurationMs: 2100,
    defaultFinishes: ["Foil", "Non-foil"],
    paymentMethods: [
      "Cash on Delivery",
      "E-Wallet (GCash / ShopeePay)",
      "Credit Card or Debit Card",
    ],
  };

  HM.state = {
    page: "home",
    searchQuery: "",

    // Unified Products & Catalog filters
    productsGame: "all",
    productsPage: 1,
    singleGame: "all",
    singleTypes: new Set(),
    singleFinish: new Set(HM.CONFIG.defaultFinishes),
    packGame: "all",
    packPage: 1,
    preorderGame: "all",
    accessoryType: "all",
    fulfillmentMethod: "delivery",

    // Product Overview state
    overviewProductId: "featured-mewtwo-30th",
    overviewReturnPage: "products",
    overviewQty: 1,

    // Events & Calendar
    eventGame: "all",
    calendarMonth: new Date(now.getFullYear(), now.getMonth(), 1),

    // Account & Onboarding (Isolated Per-Account Session)
    activeAccountKey: "",
    pendingIdentifier: "",
    pendingName: "",
    postAuthRedirect: "",
    postShippingRedirect: "",
    user: null,
    bankDetails: { ...EMPTY_BANK_DETAILS },
    purchaseHistory: [],
    historyFilter: "all",

    // Saved Addresses & Shipping
    savedAddresses: [],
    defaultAddressId: "",
    activeCheckoutAddressId: "",
    editingAddressId: "",
    shipping: { ...EMPTY_SHIPPING },
    shippingReturnPage: "checkout",

    // Cart, Favorites, Trade-In & Checkout
    cart: new Map(),
    selectedCartIds: new Set(),
    favorites: new Set(),
    tradeEntries: [],
    orderNumber: "",
    preorderBag: new Map(),
    preorderPlan: "deposit",
    preorderFulfillment: "delivery",
    cardSetupReturnPage: "checkout",
  };

  function getDefaultAddress() {
    return (
      HM.state.savedAddresses.find((entry) => entry.id === HM.state.defaultAddressId) ||
      HM.state.savedAddresses[0] ||
      null
    );
  }

  function getActiveCheckoutAddress() {
    return (
      HM.state.savedAddresses.find((entry) => entry.id === HM.state.activeCheckoutAddressId) ||
      getDefaultAddress()
    );
  }

  function syncShippingFromAddress(addressEntry) {
    const target = addressEntry || getActiveCheckoutAddress();
    if (target) {
      HM.state.shipping = {
        name: target.name || HM.state.user?.name || "",
        email: target.email || HM.state.user?.email || "",
        phone: target.phone || HM.state.user?.phone || "",
        address: target.address || "",
      };
      if (HM.state.user) {
        HM.state.user = {
          ...HM.state.user,
          name: HM.state.user.name || target.name || "",
          email: HM.state.user.email || target.email || "",
          phone: target.phone || HM.state.user.phone || "",
          address: target.address || "",
        };
      }
    } else {
      HM.state.shipping = {
        name: HM.state.user?.name || "",
        email: HM.state.user?.email || "",
        phone: HM.state.user?.phone || "",
        address: "",
      };
      if (HM.state.user) {
        HM.state.user = {
          ...HM.state.user,
          address: "",
        };
      }
    }
  }

  function loadAccountIntoState(record) {
    if (!record) {
      HM.state.activeAccountKey = "";
      HM.state.user = null;
      HM.state.savedAddresses = [];
      HM.state.defaultAddressId = "";
      HM.state.activeCheckoutAddressId = "";
      HM.state.shipping = { ...EMPTY_SHIPPING };
      HM.state.bankDetails = { ...EMPTY_BANK_DETAILS };
      HM.state.purchaseHistory = [];
      HM.state.favorites = new Set();
      return;
    }

    const cleanUser = sanitizeProfileFields(record.user);
    const cleanAddresses = sanitizeAddresses(record.savedAddresses, cleanUser);
    const defaultId =
      cleanAddresses.find((entry) => entry.id === record.defaultAddressId)?.id ||
      cleanAddresses[0]?.id ||
      "";

    HM.state.activeAccountKey = record.key;
    HM.state.user = cleanUser;
    HM.state.savedAddresses = cleanAddresses;
    HM.state.defaultAddressId = defaultId;
    HM.state.activeCheckoutAddressId = defaultId;
    HM.state.bankDetails = sanitizeBankDetails(record.bankDetails);
    HM.state.purchaseHistory = sanitizePurchaseHistory(record.purchaseHistory);
    HM.state.favorites = new Set(Array.isArray(record.favorites) ? record.favorites : []);
    syncShippingFromAddress(getDefaultAddress());
  }

  function savePersistedSession() {
    if (HM.state.user) {
      const key =
        HM.state.activeAccountKey ||
        normalizeAccountKey(HM.state.user.email || HM.state.user.phone || "");

      if (key) {
        HM.state.activeAccountKey = key;
        const existingRecord = accountsStore.accounts[key] || { key, password: "" };
        accountsStore.accounts[key] = {
          ...existingRecord,
          key,
          user: { ...HM.state.user },
          savedAddresses: HM.state.savedAddresses.map((entry) => ({ ...entry })),
          defaultAddressId: HM.state.defaultAddressId,
          bankDetails: { ...HM.state.bankDetails },
          purchaseHistory: [...HM.state.purchaseHistory],
          favorites: [...HM.state.favorites],
        };
        accountsStore.activeAccountKey = key;
      }
    } else {
      accountsStore.activeAccountKey = "";
    }

    writeAccountsStore();
  }

  function registerAccount({ identifier, name, password }) {
    const key = normalizeAccountKey(identifier);
    if (!key) return { ok: false, reason: "invalid_identifier" };
    if (findAccountRecord(key)) {
      return { ok: false, reason: "already_exists" };
    }

    const isEmail = identifier.includes("@");
    const newRecord = {
      key,
      password: String(password || ""),
      user: {
        name: (name || "").trim(),
        email: isEmail ? identifier.trim() : "",
        phone: !isEmail ? identifier.trim() : "",
        address: "",
      },
      savedAddresses: [],
      defaultAddressId: "",
      bankDetails: { ...EMPTY_BANK_DETAILS },
      purchaseHistory: [],
      favorites: [],
    };

    accountsStore.accounts[key] = newRecord;
    accountsStore.activeAccountKey = key;
    loadAccountIntoState(newRecord);
    writeAccountsStore();
    return { ok: true, account: newRecord };
  }

  function authenticateAccount({ identifier, password }) {
    const record = findAccountRecord(identifier);
    if (!record) {
      return { ok: false, reason: "not_found" };
    }

    if (record.password && record.password !== String(password || "")) {
      return { ok: false, reason: "wrong_password" };
    }

    // If a migrated account had no stored password yet, adopt the entered one
    if (!record.password && password) {
      record.password = String(password);
    }

    accountsStore.activeAccountKey = record.key;
    loadAccountIntoState(record);
    writeAccountsStore();
    return { ok: true, account: record };
  }

  function resetAccountPassword({ identifier, newPassword }) {
    const record = findAccountRecord(identifier);
    if (!record) return { ok: false, reason: "not_found" };
    record.password = String(newPassword || "");
    writeAccountsStore();
    return { ok: true };
  }

  function signOutActiveAccount() {
    // Persist current account state before clearing active memory
    if (HM.state.user && HM.state.activeAccountKey) {
      savePersistedSession();
    }
    accountsStore.activeAccountKey = "";
    loadAccountIntoState(null);
    HM.state.cart.clear();
    HM.state.selectedCartIds.clear();
    HM.state.preorderBag.clear();
    HM.state.preorderPlan = "deposit";
    HM.state.preorderFulfillment = "delivery";
    HM.state.editingAddressId = "";
    HM.state.postAuthRedirect = "";
    HM.state.postShippingRedirect = "";
    writeAccountsStore();
  }

  function hasCompleteShipping() {
    const active = getActiveCheckoutAddress();
    const address = (active?.address || HM.state.shipping.address || "").trim();
    const phone = (active?.phone || HM.state.shipping.phone || HM.state.user?.phone || "").trim();
    return Boolean(address && phone);
  }

  function addAddress({ label, name, email, phone, address, makeDefault = false }) {
    const cleanAddress = (address || "").trim();
    const cleanPhone = (phone || "").trim();
    const entry = {
      id: `addr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label:
        (label || "").trim() ||
        (HM.state.savedAddresses.length === 0
          ? "Home"
          : `Address ${HM.state.savedAddresses.length + 1}`),
      name: (name || "").trim() || HM.state.user?.name || "",
      email: (email || "").trim() || HM.state.user?.email || "",
      phone: cleanPhone || HM.state.user?.phone || "",
      address: cleanAddress,
    };

    HM.state.savedAddresses.push(entry);

    if (makeDefault || !HM.state.defaultAddressId || HM.state.savedAddresses.length === 1) {
      HM.state.defaultAddressId = entry.id;
    }

    HM.state.activeCheckoutAddressId = entry.id;
    syncShippingFromAddress(getDefaultAddress());
    savePersistedSession();
    return entry;
  }

  function updateAddress(id, updates) {
    const index = HM.state.savedAddresses.findIndex((entry) => entry.id === id);
    if (index === -1) return null;

    const current = HM.state.savedAddresses[index];
    const next = {
      ...current,
      label: (updates.label ?? current.label).trim() || current.label || "Home",
      name: (updates.name ?? current.name).trim(),
      email: (updates.email ?? current.email).trim(),
      phone: (updates.phone ?? current.phone).trim(),
      address: (updates.address ?? current.address).trim(),
    };
    HM.state.savedAddresses[index] = next;

    if (updates.makeDefault) {
      HM.state.defaultAddressId = next.id;
    }
    if (HM.state.activeCheckoutAddressId === next.id || HM.state.defaultAddressId === next.id) {
      syncShippingFromAddress(
        HM.state.activeCheckoutAddressId === next.id ? next : getDefaultAddress()
      );
    }

    savePersistedSession();
    return next;
  }

  function setDefaultAddress(id) {
    const found = HM.state.savedAddresses.find((entry) => entry.id === id);
    if (!found) return null;
    HM.state.defaultAddressId = found.id;
    HM.state.activeCheckoutAddressId = found.id;
    syncShippingFromAddress(found);
    savePersistedSession();
    return found;
  }

  function selectCheckoutAddress(id) {
    const found = HM.state.savedAddresses.find((entry) => entry.id === id);
    if (!found) return null;
    HM.state.activeCheckoutAddressId = found.id;
    syncShippingFromAddress(found);
    savePersistedSession();
    return found;
  }

  function removeAddress(id) {
    const nextList = HM.state.savedAddresses.filter((entry) => entry.id !== id);
    HM.state.savedAddresses = nextList;

    if (HM.state.defaultAddressId === id) {
      HM.state.defaultAddressId = nextList[0]?.id || "";
    }
    if (HM.state.activeCheckoutAddressId === id) {
      HM.state.activeCheckoutAddressId = HM.state.defaultAddressId;
    }

    syncShippingFromAddress(getDefaultAddress());
    savePersistedSession();
  }

  function clearBankDetails() {
    HM.state.bankDetails = { ...EMPTY_BANK_DETAILS };
    savePersistedSession();
  }

  // Restore active signed-in account if one exists
  if (accountsStore.activeAccountKey && accountsStore.accounts[accountsStore.activeAccountKey]) {
    loadAccountIntoState(accountsStore.accounts[accountsStore.activeAccountKey]);
  }
  writeAccountsStore();

  HM.accounts = {
    normalizeKey: normalizeAccountKey,
    find: findAccountRecord,
    exists: (identifier) => Boolean(findAccountRecord(identifier)),
    register: registerAccount,
    authenticate: authenticateAccount,
    resetPassword: resetAccountPassword,
    signOut: signOutActiveAccount,
  };

  HM.addresses = {
    getAll: () => HM.state.savedAddresses,
    getDefault: getDefaultAddress,
    getActiveCheckout: getActiveCheckoutAddress,
    hasCompleteShipping,
    syncShippingFromAddress,
    add: addAddress,
    update: updateAddress,
    setDefault: setDefaultAddress,
    selectCheckout: selectCheckoutAddress,
    remove: removeAddress,
  };

  HM.clearBankDetails = clearBankDetails;
  HM.saveSession = savePersistedSession;
})();
