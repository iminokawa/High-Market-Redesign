/**
 * Shipping Details form & Add Credit / Debit Card setup screen:
 * handles address add/edit, PH mobile validation, and live virtual card preview.
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});
  HM.pages = HM.pages || {};

  function hasCompleteShipping() {
    return HM.addresses.hasCompleteShipping();
  }

  function hasCardOrBankingDetails() {
    const bank = HM.state.bankDetails || {};
    return Boolean(
      (bank.cardNumber || "").trim() ||
        ((bank.bankName || "").trim() && (bank.accountNumber || "").trim())
    );
  }

  function formatCardInputValue(raw) {
    const digits = raw.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
  }

  function formatExpiryInputValue(raw) {
    const digits = raw.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return digits;
  }

  function maskCardNumber(raw) {
    const digits = raw.replace(/\D/g, "");
    if (digits.length >= 8) {
      return `${digits.slice(0, 4)} •••• •••• ${digits.slice(-4)}`;
    }
    if (digits.length >= 4) {
      return `•••• •••• •••• ${digits.slice(-4)}`;
    }
    return raw.trim();
  }

  function renderShipping() {
    const { shippingReturnPage, editingAddressId, user } = HM.state;
    const isOnboarding = !hasCompleteShipping();
    const editingEntry =
      editingAddressId && editingAddressId !== "new"
        ? HM.addresses.getAll().find((entry) => entry.id === editingAddressId)
        : null;
    const activeEntry =
      editingAddressId === "new" ? null : editingEntry || HM.addresses.getActiveCheckout();

    const headingEl = document.querySelector("#shippingHeading");
    const onboardingEl = document.querySelector("#shippingOnboardingNote");

    if (isOnboarding) {
      if (headingEl) headingEl.textContent = "Add Shipping Details";
      if (onboardingEl) onboardingEl.hidden = false;
    } else if (editingAddressId === "new") {
      if (headingEl) headingEl.textContent = "Add New Address";
      if (onboardingEl) onboardingEl.hidden = true;
    } else {
      if (headingEl) headingEl.textContent = "Edit Shipping Details";
      if (onboardingEl) onboardingEl.hidden = true;
    }

    document.querySelector("#shippingLabel").value = activeEntry?.label || "";
    document.querySelector("#shippingName").value =
      activeEntry?.name || user?.name || HM.state.shipping.name || "";
    document.querySelector("#shippingEmail").value =
      activeEntry?.email || user?.email || HM.state.shipping.email || "";
    document.querySelector("#shippingPhone").value =
      activeEntry?.phone || user?.phone || HM.state.shipping.phone || "";
    document.querySelector("#shippingAddress").value = activeEntry?.address || "";

    const setDefaultCheckbox = document.querySelector("#shippingSetDefault");
    if (setDefaultCheckbox) {
      setDefaultCheckbox.checked =
        isOnboarding ||
        HM.addresses.getAll().length === 0 ||
        Boolean(activeEntry && activeEntry.id === HM.state.defaultAddressId);
    }

    document.querySelector("#savedAddressNote").textContent = activeEntry?.address
      ? `Active delivery address: ${activeEntry.address}`
      : "Enter your phone number and delivery address to save it for checkout.";

    const backLabels = {
      cart: "Back to My Cart",
      checkout: "Back to Checkout",
      account: "Back to Account Details",
      products: "Back to Products",
    };
    document.querySelector("#shippingBackLabel").textContent =
      backLabels[shippingReturnPage] || "Back to Products";
  }

  function syncCardPreview() {
    const numInput = document.querySelector("#setupCardNumber");
    const nameInput = document.querySelector("#setupCardName");
    const expInput = document.querySelector("#setupCardExpiry");

    const previewNum = document.querySelector("#previewCardNumber");
    const previewName = document.querySelector("#previewCardName");
    const previewExp = document.querySelector("#previewCardExpiry");

    if (previewNum) {
      const formatted = formatCardInputValue(numInput?.value || "");
      previewNum.textContent = formatted || "•••• •••• •••• ••••";
    }
    if (previewName) {
      const cleanName = (nameInput?.value || "").trim().toUpperCase();
      previewName.textContent = cleanName || "YOUR NAME";
    }
    if (previewExp) {
      const cleanExp = (expInput?.value || "").trim();
      previewExp.textContent = cleanExp || "MM/YY";
    }
  }

  function renderCardSetup() {
    const bank = HM.state.bankDetails || {};
    const nameEl = document.querySelector("#setupCardName");
    const numEl = document.querySelector("#setupCardNumber");
    const expEl = document.querySelector("#setupCardExpiry");
    const cvvEl = document.querySelector("#setupCardCvv");
    const bankEl = document.querySelector("#setupBankName");
    const defEl = document.querySelector("#setupCardSetDefault");

    if (nameEl) nameEl.value = bank.accountName || HM.state.user?.name || "";
    if (numEl) numEl.value = "";
    if (expEl) expEl.value = bank.cardExpiry || "";
    if (cvvEl) cvvEl.value = "";
    if (bankEl) bankEl.value = bank.bankName || "";
    if (defEl) defEl.checked = true;

    syncCardPreview();
    setTimeout(() => numEl?.focus(), 60);
  }

  function bindEvents() {
    const shippingForm = document.querySelector("#shippingForm");

    shippingForm?.addEventListener("submit", (event) => {
      event.preventDefault();

      const label = document.querySelector("#shippingLabel").value.trim();
      const name = document.querySelector("#shippingName").value.trim();
      const email = document.querySelector("#shippingEmail").value.trim();
      const phoneInput = document.querySelector("#shippingPhone");
      const phone = HM.utils.formatPHPhone(phoneInput.value);
      phoneInput.value = phone;
      if (!HM.utils.isValidPHPhone(phone)) {
        HM.utils.validatePHPhoneInput(phoneInput);
        phoneInput.reportValidity();
        HM.utils.showToast(
          "Enter a valid PH mobile number (e.g. 0917 123 4567 or +63 917 123 4567)."
        );
        return;
      }
      const address = document.querySelector("#shippingAddress").value.trim();
      const makeDefault = Boolean(document.querySelector("#shippingSetDefault")?.checked);

      const editingId = HM.state.editingAddressId;
      const activeExisting =
        editingId && editingId !== "new"
          ? HM.addresses.getAll().find((entry) => entry.id === editingId)
          : editingId === "new"
            ? null
            : HM.addresses.getActiveCheckout();

      if (activeExisting) {
        HM.addresses.update(activeExisting.id, {
          label,
          name,
          email,
          phone,
          address,
          makeDefault,
        });
      } else {
        HM.addresses.add({
          label,
          name,
          email,
          phone,
          address,
          makeDefault,
        });
      }

      // Sync to signed-in user profile too
      if (HM.state.user) {
        HM.state.user = {
          ...HM.state.user,
          name: name || HM.state.user.name,
          email: email || HM.state.user.email,
          phone: phone || HM.state.user.phone,
          address: HM.addresses.getDefault()?.address || address,
        };
        HM.pages.auth.syncHeaderAuthUI();
      }
      HM.saveSession();

      const nextPage = HM.state.postShippingRedirect || HM.state.shippingReturnPage || "checkout";
      HM.state.editingAddressId = "";
      HM.state.postShippingRedirect = "";

      HM.utils.showToast("Shipping details saved");
      HM.router.setPage(
        nextPage === "checkout" && HM.pages.cart.getSelectedCartItems().length === 0
          ? "cart"
          : nextPage === "preorderReserve" && HM.state.preorderBag.size === 0
            ? "preorders"
            : nextPage
      );
    });

    shippingForm?.addEventListener("click", (event) => {
      const editButton = event.target.closest("[data-focus]");
      if (editButton) {
        const input = document.querySelector(`#${editButton.dataset.focus}`);
        if (input) {
          input.focus();
          input.select();
        }
      }
    });

    document.querySelector("#shippingBackLink")?.addEventListener("click", () => {
      HM.state.editingAddressId = "";
      HM.state.postShippingRedirect = "";
      const fallback = HM.state.shippingReturnPage || "products";
      HM.router.setPage(fallback === "checkout" && !hasCompleteShipping() ? "cart" : fallback);
    });

    // Add Credit / Debit Card form (live formatting + preview + save)
    const setupCardNumber = document.querySelector("#setupCardNumber");
    const setupCardExpiry = document.querySelector("#setupCardExpiry");
    const setupCardName = document.querySelector("#setupCardName");

    setupCardNumber?.addEventListener("input", () => {
      setupCardNumber.value = formatCardInputValue(setupCardNumber.value);
      syncCardPreview();
    });

    setupCardExpiry?.addEventListener("input", () => {
      setupCardExpiry.value = formatExpiryInputValue(setupCardExpiry.value);
      syncCardPreview();
    });

    setupCardName?.addEventListener("input", syncCardPreview);

    document.querySelector("#cardSetupForm")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const rawNumber = (setupCardNumber?.value || "").replace(/\D/g, "");
      if (rawNumber.length < 12) {
        HM.utils.showToast("Please enter a valid card number.");
        setupCardNumber?.focus();
        return;
      }

      const expiry = (setupCardExpiry?.value || "").trim();
      if (!/^\d{2}\/\d{2}$/.test(expiry)) {
        HM.utils.showToast("Please enter expiry in MM/YY format.");
        setupCardExpiry?.focus();
        return;
      }

      const cardholder = (setupCardName?.value || "").trim();
      const bankName = (document.querySelector("#setupBankName")?.value || "").trim();
      const setDefault = Boolean(document.querySelector("#setupCardSetDefault")?.checked);

      HM.state.bankDetails = {
        ...HM.state.bankDetails,
        bankName: bankName || HM.state.bankDetails?.bankName || "",
        accountName: cardholder || HM.state.bankDetails?.accountName || "",
        cardNumber: maskCardNumber(rawNumber),
        cardExpiry: expiry,
        defaultPaymentMethod: setDefault
          ? "Credit Card or Debit Card"
          : HM.state.bankDetails?.defaultPaymentMethod || "",
      };
      HM.state.selectedCheckoutPayment = "Credit Card or Debit Card";
      HM.saveSession();

      const returnTarget = HM.state.cardSetupReturnPage || "checkout";
      HM.state.cardSetupReturnPage = "checkout";
      HM.utils.showToast("Card details saved!");
      HM.router.setPage(returnTarget);
    });

    const returnFromCardSetup = () => {
      const returnTarget = HM.state.cardSetupReturnPage || "checkout";
      HM.state.cardSetupReturnPage = "checkout";
      HM.router.setPage(returnTarget);
    };
    document.querySelector("#cardSetupBackLink")?.addEventListener("click", returnFromCardSetup);
    document.querySelector("#cardSetupCancelBtn")?.addEventListener("click", returnFromCardSetup);
  }

  HM.pages.shipping = {
    hasCompleteShipping,
    hasCardOrBankingDetails,
    renderShipping,
    renderCardSetup,
    bindEvents,
  };
})();
