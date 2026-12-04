/**
 * Authentication, Onboarding, Password Reset, Welcome Swirl, Theme Switch & Header Popover:
 * - Log In -> sets signed-in session and returns to target route
 * - Sign Up -> Enter Your Name -> Create a Password -> Welcome Screen -> Go Shopping!
 * - Forgot Password / Change Password -> dedicated Reset Password screen
 * - Header account circle + floating popover (Account / Dark Mode / Sign Out)
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});
  HM.pages = HM.pages || {};

  const THEME_STORAGE_KEY = "high_market_v2_theme";
  let welcomeEnterTimer = null;
  let welcomeReplayTimer = null;

  function syncHeaderAuthUI() {
    const authLinks = document.querySelector("#headerAuthLinks");
    const accountControl = document.querySelector("#headerAccountControl");
    const popoverName = document.querySelector("#accountPopoverName");
    const user = HM.state.user;

    if (user) {
      authLinks.hidden = true;
      accountControl.hidden = false;
      popoverName.textContent = user.name || "High Market Member";
    } else {
      authLinks.hidden = false;
      accountControl.hidden = true;
      closeAccountPopover();
    }
  }

  function applyTheme(theme, { announce = false } = {}) {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.dataset.theme = "dark";
    } else {
      delete document.documentElement.dataset.theme;
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
    } catch {
      // Ignore storage errors in private browsing
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute("content", isDark ? "#0d1822" : "#9fed72");
    }

    const toggleBtn = document.querySelector("#darkModeToggleBtn");
    if (toggleBtn) {
      toggleBtn.classList.toggle("is-active", isDark);
      toggleBtn.setAttribute("aria-checked", String(isDark));
    }

    if (announce && HM.utils?.showToast) {
      HM.utils.showToast(isDark ? "Dark mode enabled" : "Light mode enabled");
    }
  }

  function initTheme() {
    let saved = "light";
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY) || "light";
    } catch {
      saved = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    }
    applyTheme(saved === "dark" ? "dark" : "light", { announce: false });
  }

  function closeAccountPopover() {
    const wrapper = document.querySelector("#headerAccountControl");
    const trigger = document.querySelector("#accountMenuButton");
    if (wrapper) wrapper.classList.remove("open");
    if (trigger) trigger.setAttribute("aria-expanded", "false");
    if (document.activeElement && wrapper && wrapper.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  }

  function toggleAccountPopover() {
    const wrapper = document.querySelector("#headerAccountControl");
    const trigger = document.querySelector("#accountMenuButton");
    if (!wrapper || !trigger) return;
    const willOpen = !wrapper.classList.contains("open");
    wrapper.classList.toggle("open", willOpen);
    trigger.setAttribute("aria-expanded", String(willOpen));
  }

  function inferNameFromIdentifier(identifier) {
    if (!identifier) return "";
    if (identifier.includes("@")) {
      const localPart = identifier.split("@")[0].replace(/[._-]+/g, " ");
      return localPart
        .split(" ")
        .filter(Boolean)
        .map((word) => word[0].toUpperCase() + word.slice(1))
        .join(" ");
    }
    return "";
  }

  function signInUser({ name, email, phone, address }) {
    const existing = HM.state.user || {};
    const defaultAddr = HM.addresses.getDefault();
    const profile = {
      name: (name ?? existing.name ?? defaultAddr?.name ?? "").trim(),
      email: (email ?? existing.email ?? defaultAddr?.email ?? "").trim(),
      phone: (phone ?? existing.phone ?? defaultAddr?.phone ?? "").trim(),
      address: (address ?? defaultAddr?.address ?? existing.address ?? "").trim(),
    };

    HM.state.user = profile;
    HM.addresses.syncShippingFromAddress();
    HM.saveSession();
    syncHeaderAuthUI();
  }

  function signOutUser() {
    HM.accounts.signOut();
    syncHeaderAuthUI();
    HM.favorites.syncUI();
    HM.pages.cart.render();
    HM.pages.checkout.syncPreorderQueueUI();
    closeAccountPopover();
    HM.utils.showToast("Signed out");
    HM.router.setPage("home");
  }

  function evaluatePassword(value) {
    return {
      length: value.length >= 8,
      letter: /[A-Za-z]/.test(value),
      number: /\d/.test(value),
    };
  }

  function updatePasswordChecklist(listSelector, value) {
    const rules = evaluatePassword(value);
    const list = document.querySelector(listSelector);
    if (!list) return rules;

    Object.entries(rules).forEach(([key, met]) => {
      const item = list.querySelector(`[data-rule="${key}"]`);
      if (item) item.classList.toggle("met", met);
    });
    return rules;
  }

  function renderResetPassword() {
    const signedIn = Boolean(HM.state.user);
    const identifierInput = document.querySelector("#resetIdentifier");
    const loginIdentifier = document.querySelector("#loginIdentifier")?.value.trim() || "";

    document.querySelector("#resetPasswordTitle").textContent = signedIn
      ? "Change Password"
      : "Reset Password";
    document.querySelector("#resetPasswordSubtitle").textContent = signedIn
      ? "Choose a new password for your High Market account."
      : "Enter your account email or mobile number and choose a new password.";
    document.querySelector("#resetBackBtn").textContent = signedIn
      ? "← Back to Account Details"
      : "← Back to Log In";

    identifierInput.value =
      HM.state.user?.email || loginIdentifier || HM.state.shipping.email || "";
    document.querySelector("#resetNewPassword").value = "";
    document.querySelector("#resetConfirmPassword").value = "";
    document.querySelector("#resetPasswordError").hidden = true;
    updatePasswordChecklist("#resetPasswordRules", "");
  }

  function replayWelcomeLogoSwirl() {
    const stage = document.querySelector("#welcomeLogoStage");
    if (
      !stage ||
      stage.classList.contains("is-swirl-entering") ||
      stage.classList.contains("is-swirl-replaying")
    ) {
      return;
    }

    stage.classList.add("is-swirl-replaying");

    clearTimeout(welcomeReplayTimer);
    welcomeReplayTimer = setTimeout(() => {
      stage.classList.remove("is-swirl-replaying");
    }, 1150);
  }

  function renderLogin() {
    const promptNote = document.querySelector("#loginPromptNote");
    const isCheckoutPrompt =
      HM.state.postAuthRedirect === "checkout" || HM.state.postAuthRedirect === "shipping";
    if (promptNote) {
      promptNote.hidden = !isCheckoutPrompt;
    }

    const loginError = document.querySelector("#loginError");
    if (loginError) {
      loginError.hidden = true;
      loginError.textContent = "";
    }

    const identifierInput = document.querySelector("#loginIdentifier");
    if (identifierInput) {
      setTimeout(() => identifierInput.focus(), 60);
    }
  }

  function renderWelcome() {
    const displayName = HM.state.user?.name || HM.state.shipping.name || "High Market Member";
    document.querySelector("#welcomeUserName").textContent = displayName;

    const ctaBtn = document.querySelector("#welcomeCtaBtn");
    if (ctaBtn) {
      const wantsPreorder =
        HM.state.postAuthRedirect === "preorderReserve" && HM.state.preorderBag.size > 0;
      const wantsCheckout =
        (HM.state.postAuthRedirect === "checkout" || HM.state.postAuthRedirect === "shipping") &&
        HM.pages.cart.getSelectedCartItems().length > 0;
      const needsShipping = !HM.addresses.hasCompleteShipping();

      const destination = wantsPreorder
        ? "preorderReserve"
        : wantsCheckout
          ? "checkout"
          : "products";

      if (needsShipping) {
        HM.state.postShippingRedirect = destination;
        HM.state.shippingReturnPage = destination;
        HM.state.editingAddressId = "";
        ctaBtn.textContent = "Set Up Shipping Details";
        ctaBtn.dataset.page = "shipping";
        ctaBtn.dataset.returnPage = destination;
      } else {
        ctaBtn.textContent = wantsPreorder
          ? "Continue to Pre-Order"
          : wantsCheckout
            ? "Continue to Checkout"
            : "Go Shopping!";
        ctaBtn.dataset.page = destination;
        delete ctaBtn.dataset.returnPage;
      }
    }

    const shell = document.querySelector("#welcomeShell");
    const stage = document.querySelector("#welcomeLogoStage");

    clearTimeout(welcomeEnterTimer);
    clearTimeout(welcomeReplayTimer);

    if (stage) {
      stage.classList.remove("is-swirl-entering", "is-swirl-replaying");
    }
    if (shell) {
      shell.classList.remove("is-welcome-ready", "is-welcome-entering");
      void shell.offsetWidth;
      shell.classList.add("is-welcome-ready", "is-welcome-entering");
    }
    if (stage) {
      void stage.offsetWidth;
      stage.classList.add("is-swirl-entering");
    }

    welcomeEnterTimer = setTimeout(() => {
      if (stage) stage.classList.remove("is-swirl-entering");
      if (shell) shell.classList.remove("is-welcome-entering");
    }, 1450);
  }

  function bindEvents() {
    // Password Show / Hide toggles across all auth forms
    document.addEventListener("click", (event) => {
      const toggleBtn = event.target.closest("[data-toggle-password]");
      if (!toggleBtn) return;

      const input = document.querySelector(`#${toggleBtn.dataset.togglePassword}`);
      if (!input) return;

      const isHidden = input.type === "password";
      input.type = isHidden ? "text" : "password";
      toggleBtn.textContent = isHidden ? "Hide" : "Show";
      toggleBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
    });

    // Dark Mode toggle inside Account hover popover
    initTheme();
    const darkModeToggleBtn = document.querySelector("#darkModeToggleBtn");
    if (darkModeToggleBtn) {
      darkModeToggleBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        const isCurrentlyDark = document.documentElement.dataset.theme === "dark";
        applyTheme(isCurrentlyDark ? "light" : "dark", { announce: true });
      });
    }

    // Account circle popover hover (fine pointer) + click toggle (touch & desktop)
    const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const accountControl = document.querySelector("#headerAccountControl");
    const accountMenuButton = document.querySelector("#accountMenuButton");
    const accountPopover = document.querySelector("#accountPopover");

    accountMenuButton?.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleAccountPopover();
    });

    accountControl?.addEventListener("mouseenter", () => {
      if (!canHover()) return;
      accountControl.classList.add("open");
      accountMenuButton?.setAttribute("aria-expanded", "true");
    });

    accountControl?.addEventListener("mouseleave", () => {
      if (!canHover()) return;
      closeAccountPopover();
    });

    if (accountPopover) {
      accountPopover.addEventListener("click", (event) => {
        const clickedBtn = event.target.closest("button");
        if (clickedBtn && clickedBtn.id !== "darkModeToggleBtn") {
          closeAccountPopover();
        }
      });
    }

    document.addEventListener("click", (event) => {
      if (!event.target.closest("#headerAccountControl")) {
        closeAccountPopover();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeAccountPopover();
      }
    });

    document.querySelector("#signOutButton")?.addEventListener("click", signOutUser);
    document.querySelector("#accountSignOutBtn")?.addEventListener("click", signOutUser);

    // Log In form (Per-Account Isolated Auth)
    const loginIdentifierEl = document.querySelector("#loginIdentifier");
    const loginPasswordEl = document.querySelector("#loginPassword");
    const loginErrorEl = document.querySelector("#loginError");

    const clearLoginError = () => {
      if (loginErrorEl) {
        loginErrorEl.hidden = true;
        loginErrorEl.textContent = "";
      }
    };
    loginIdentifierEl?.addEventListener("input", clearLoginError);
    loginPasswordEl?.addEventListener("input", clearLoginError);

    document.querySelector("#loginForm")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const identifier = loginIdentifierEl.value.trim();
      const password = loginPasswordEl.value;
      clearLoginError();

      const result = HM.accounts.authenticate({ identifier, password });
      if (!result.ok) {
        if (loginErrorEl) {
          loginErrorEl.textContent =
            result.reason === "wrong_password"
              ? "Incorrect password. Please try again or use Forgot password."
              : "No account found for that email or mobile number. Click 'Create an account' below to sign up.";
          loginErrorEl.hidden = false;
        }
        return;
      }

      loginPasswordEl.value = "";
      syncHeaderAuthUI();
      HM.favorites.syncUI();

      const redirectPage = HM.state.postAuthRedirect;
      HM.state.postAuthRedirect = "";
      const destination =
        redirectPage === "preorderReserve" && HM.state.preorderBag.size > 0
          ? "preorderReserve"
          : (redirectPage === "checkout" || redirectPage === "shipping") &&
              HM.pages.cart.getSelectedCartItems().length > 0
            ? "checkout"
            : "products";

      if (!HM.addresses.hasCompleteShipping()) {
        HM.state.postShippingRedirect = destination;
        HM.state.shippingReturnPage = destination;
        HM.state.editingAddressId = "";
        HM.utils.showToast("Please add your shipping address and phone number to continue.");
        HM.router.setPage("shipping");
        return;
      }

      HM.utils.showToast(
        HM.state.user.name ? `Welcome back, ${HM.state.user.name}!` : "Welcome back!"
      );
      HM.router.setPage(destination);
    });

    document.querySelector("#forgotPasswordBtn")?.addEventListener("click", () => {
      HM.router.setPage("forgotPassword");
    });

    // Sign Up -> Enter Your Name
    document.querySelector("#signupForm")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const identifier = document.querySelector("#signupIdentifier").value.trim();

      if (HM.accounts.exists(identifier)) {
        document.querySelector("#loginIdentifier").value = identifier;
        HM.utils.showToast("Account already exists — please log in.");
        HM.router.setPage("login");
        return;
      }

      HM.state.pendingIdentifier = identifier;
      document.querySelector("#onboardingName").value = "";
      HM.router.setPage("enterName");
      setTimeout(() => document.querySelector("#onboardingName").focus(), 60);
    });

    // Enter Your Name -> Create Password
    document.querySelector("#enterNameForm")?.addEventListener("submit", (event) => {
      event.preventDefault();
      HM.state.pendingName = document.querySelector("#onboardingName").value.trim();
      document.querySelector("#signupPassword").value = "";
      document.querySelector("#signupPasswordConfirm").value = "";
      document.querySelector("#signupPasswordError").hidden = true;
      updatePasswordChecklist("#signupPasswordRules", "");
      HM.router.setPage("createPassword");
      setTimeout(() => document.querySelector("#signupPassword").focus(), 60);
    });

    // Create Password live checklist & submission -> Welcome Screen
    document.querySelector("#signupPassword")?.addEventListener("input", (event) => {
      updatePasswordChecklist("#signupPasswordRules", event.target.value);
      document.querySelector("#signupPasswordError").hidden = true;
    });

    document.querySelector("#signupPasswordConfirm")?.addEventListener("input", () => {
      document.querySelector("#signupPasswordError").hidden = true;
    });

    document.querySelector("#createPasswordForm")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const password = document.querySelector("#signupPassword").value;
      const confirm = document.querySelector("#signupPasswordConfirm").value;
      const errorEl = document.querySelector("#signupPasswordError");
      const rules = updatePasswordChecklist("#signupPasswordRules", password);

      if (!rules.length || !rules.letter || !rules.number) {
        errorEl.textContent =
          "Password must be at least 8 characters and include a letter and a number.";
        errorEl.hidden = false;
        return;
      }

      if (password !== confirm) {
        errorEl.textContent = "Passwords do not match. Please re-enter your password.";
        errorEl.hidden = false;
        return;
      }

      const identifier = HM.state.pendingIdentifier || "";
      const fullName = HM.state.pendingName || inferNameFromIdentifier(identifier);

      const reg = HM.accounts.register({
        identifier,
        name: fullName,
        password,
      });

      if (!reg.ok) {
        errorEl.textContent =
          reg.reason === "already_exists"
            ? "An account with this email or mobile already exists. Please log in."
            : "Please enter a valid email or mobile number.";
        errorEl.hidden = false;
        return;
      }

      syncHeaderAuthUI();
      HM.favorites.syncUI();
      document.querySelector("#signupPassword").value = "";
      document.querySelector("#signupPasswordConfirm").value = "";
      renderWelcome();
      HM.router.setPage("welcome");
    });

    // Forgot / Reset Password live checklist & submission
    document.querySelector("#resetNewPassword")?.addEventListener("input", (event) => {
      updatePasswordChecklist("#resetPasswordRules", event.target.value);
      document.querySelector("#resetPasswordError").hidden = true;
    });

    document.querySelector("#resetConfirmPassword")?.addEventListener("input", () => {
      document.querySelector("#resetPasswordError").hidden = true;
    });

    document.querySelector("#resetPasswordForm")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const identifier = document.querySelector("#resetIdentifier").value.trim();
      const newPassword = document.querySelector("#resetNewPassword").value;
      const confirmPassword = document.querySelector("#resetConfirmPassword").value;
      const errorEl = document.querySelector("#resetPasswordError");
      const rules = updatePasswordChecklist("#resetPasswordRules", newPassword);

      if (!rules.length || !rules.letter || !rules.number) {
        errorEl.textContent =
          "Password must be at least 8 characters and include a letter and a number.";
        errorEl.hidden = false;
        return;
      }

      if (newPassword !== confirmPassword) {
        errorEl.textContent = "Passwords do not match. Please check both fields.";
        errorEl.hidden = false;
        return;
      }

      const resetRes = HM.accounts.resetPassword({
        identifier: HM.state.activeAccountKey || identifier,
        newPassword,
      });

      if (!resetRes.ok) {
        errorEl.textContent = "No account found for that email or mobile number.";
        errorEl.hidden = false;
        return;
      }

      document.querySelector("#resetNewPassword").value = "";
      document.querySelector("#resetConfirmPassword").value = "";
      HM.utils.showToast("Password updated successfully!");

      if (HM.state.user) {
        HM.router.setPage("account");
      } else {
        document.querySelector("#loginIdentifier").value = identifier;
        HM.router.setPage("login");
      }
    });

    document.querySelector("#resetBackBtn")?.addEventListener("click", () => {
      HM.router.setPage(HM.state.user ? "account" : "login");
    });

    // Welcome screen logo hover replay for green swirl spin
    const welcomeLogoBtn = document.querySelector("#welcomeLogoBtn");
    if (welcomeLogoBtn) {
      welcomeLogoBtn.addEventListener("mouseenter", replayWelcomeLogoSwirl);
    }
  }

  HM.pages.auth = {
    syncHeaderAuthUI,
    closeAccountPopover,
    signInUser,
    signOutUser,
    renderLogin,
    renderResetPassword,
    renderWelcome,
    bindEvents,
    // Backward-compatible delegators for callers referencing HM.pages.auth.*
    renderAccount: () => HM.pages.account.renderAccount(),
    renderBankDetails: () => HM.pages.account.renderBankDetails(),
    renderPurchaseHistory: () => HM.pages.account.renderPurchaseHistory(),
  };
})();
