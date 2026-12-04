/**
 * Account Details page:
 * - Profile form with inline pencil-focus editing
 * - Saved Addresses inline add/edit/default/delete manager
 * - Bank & Payment Details + default checkout payment method selector
 * - Purchase History filter, Buy Again reorder, and collapsible Pickup Ticket drawer
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});
  HM.pages = HM.pages || {};

  let inlineEditingAddressId = "";

  function openInlineAddressEditor(editId = "") {
    const editor = document.querySelector("#accountAddressEditor");
    if (!editor) return;

    inlineEditingAddressId = editId;
    const existing = editId
      ? HM.addresses.getAll().find((entry) => entry.id === editId)
      : null;

    document.querySelector("#inlineAddressEditorTitle").textContent = existing
      ? "Edit Saved Address"
      : "Add New Address";
    document.querySelector("#newAddrLabel").value = existing?.label || "";
    document.querySelector("#newAddrName").value =
      existing?.name || HM.state.user?.name || "";
    document.querySelector("#newAddrPhone").value =
      existing?.phone || HM.state.user?.phone || "";
    document.querySelector("#newAddrAddress").value = existing?.address || "";
    document.querySelector("#newAddrDefault").checked = existing
      ? existing.id === HM.state.defaultAddressId
      : HM.addresses.getAll().length === 0;

    editor.hidden = false;
    setTimeout(() => document.querySelector("#newAddrLabel")?.focus(), 40);
  }

  function closeInlineAddressEditor() {
    const editor = document.querySelector("#accountAddressEditor");
    if (editor) editor.hidden = true;
    inlineEditingAddressId = "";
  }

  function renderSavedAddresses() {
    const { escapeHtml } = HM.utils;
    const container = document.querySelector("#accountSavedAddressesList");
    if (!container) return;

    const list = HM.addresses.getAll();
    if (list.length === 0) {
      container.innerHTML =
        '<div class="saved-address-empty">No saved addresses yet. Click <strong>+ Add Address</strong> to add a delivery address.</div>';
      return;
    }

    container.innerHTML = list
      .map((addr) => {
        const isDefault = addr.id === HM.state.defaultAddressId;
        return `
          <div class="saved-address-card ${isDefault ? "is-default" : ""}">
            <div class="saved-address-card-main">
              <div class="saved-address-card-top">
                <span class="address-label-badge">${escapeHtml(addr.label || "Address")}</span>
                ${isDefault ? '<span class="default-pill-badge">Default</span>' : ""}
              </div>
              <strong class="saved-address-recipient">${escapeHtml(addr.name || HM.state.user?.name || "Recipient")}</strong>
              <p class="saved-address-line">${escapeHtml(addr.address)}</p>
              ${addr.phone ? `<span class="saved-address-phone">${escapeHtml(addr.phone)}</span>` : ""}
            </div>
            <div class="saved-address-card-actions">
              ${
                !isDefault
                  ? `<button type="button" class="address-action-btn address-action-btn--primary" data-addr-default="${escapeHtml(addr.id)}">Set as Default</button>`
                  : ""
              }
              <button type="button" class="address-action-btn" data-addr-edit="${escapeHtml(addr.id)}">Edit</button>
              <button type="button" class="address-action-btn address-action-btn--danger" data-addr-delete="${escapeHtml(addr.id)}">Delete</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderBankDetails() {
    const bank = HM.state.bankDetails || {};
    document.querySelector("#bankName").value = bank.bankName || "";
    document.querySelector("#bankAccountName").value = bank.accountName || "";
    document.querySelector("#bankAccountNumber").value = bank.accountNumber || "";
    document.querySelector("#bankGcash").value = bank.gcashNumber || "";
    document.querySelector("#bankShopeePay").value = bank.shopeePayNumber || "";
    document.querySelector("#bankCardNumber").value = bank.cardNumber || "";
    document.querySelector("#bankCardExpiry").value = bank.cardExpiry || "";

    const preferredPayment = bank.defaultPaymentMethod || "Cash on Delivery";
    document.querySelectorAll('input[name="defaultPaymentMethod"]').forEach((radio) => {
      radio.checked = radio.value === preferredPayment;
    });
  }

  function renderPurchaseHistory() {
    const { escapeHtml, formatPeso } = HM.utils;
    const filter = HM.state.historyFilter || "all";
    const allOrders = HM.state.purchaseHistory || [];
    const orders =
      filter === "all" ? allOrders : allOrders.filter((order) => order.status === filter);

    HM.productCard.updateFilterNav("historyFilterNav", filter, "status");

    const countEl = document.querySelector("#purchaseHistoryCount");
    countEl.textContent =
      orders.length === 1
        ? "Showing 1 order at High Market."
        : `Showing ${orders.length} orders at High Market.`;

    const container = document.querySelector("#purchaseHistoryList");
    if (orders.length === 0) {
      const emptyCopy =
        allOrders.length === 0
          ? "No orders placed yet. Orders you complete will appear here."
          : "No orders found in this category yet.";
      container.innerHTML = `<div class="history-empty">${emptyCopy}</div>`;
      return;
    }

    container.innerHTML = orders
      .map((order) => {
        const statusClass =
          order.status === "Completed" || order.status === "Ready for Pickup"
            ? "history-status--completed"
            : order.status === "Pre-Order Reserved"
              ? "history-status--preorder"
              : "history-status--processing";

        const pickupBadge = order.pickupTicket
          ? `<span class="default-pill-badge">${order.isPreorder ? "Pre-Order Pass" : "Cubao Pickup"} · ${escapeHtml(order.pickupTicket.code)}</span>`
          : "";

        const ticketDrawerMarkup = order.pickupTicket
          ? `<div class="history-ticket-drawer" data-ticket-drawer="${escapeHtml(order.orderNumber)}" hidden>${HM.pickupTicket.buildMarkup(order.pickupTicket)}</div>`
          : "";

        const itemsMarkup = order.items
          .map((item) => {
            const catalogProduct = HM.catalog.productById.get(item.id);
            const image = item.image || catalogProduct?.image || "";
            const isCard = Boolean(item.isCard ?? catalogProduct?.isCard);
            const thumbMarkup = HM.productCard.createThumbnailMarkup({
              ...catalogProduct,
              ...item,
              image,
              isCard,
            });

            return `
              <div class="history-item-row">
                <div class="history-item-thumb">${thumbMarkup}</div>
                <div class="history-item-info">
                  <strong data-open-product="${escapeHtml(item.id)}" role="button" tabindex="0">
                    ${escapeHtml(item.name)}
                  </strong>
                  <span>${escapeHtml(item.tag || "HIGH MARKET")}</span>
                </div>
                <span class="history-item-qty">Qty: <strong>${item.quantity}</strong></span>
                <span class="history-item-price">${formatPeso(item.price * item.quantity)}</span>
              </div>
            `;
          })
          .join("");

        return `
          <article class="history-order-card">
            <header class="history-order-header">
              <div class="history-order-meta">
                <strong>Order #${escapeHtml(order.orderNumber)}</strong>
                <span>${escapeHtml(order.date)}</span>
                <span>· ${escapeHtml(order.paymentMethod)}</span>
                ${pickupBadge}
              </div>
              <span class="history-status ${statusClass}">${escapeHtml(order.status)}</span>
            </header>

            <div class="history-items">${itemsMarkup}</div>
            ${ticketDrawerMarkup}

            <footer class="history-order-footer">
              <div class="history-footer-actions">
                <button
                  type="button"
                  class="buy-again-btn"
                  data-reorder="${escapeHtml(order.orderNumber)}"
                >
                  Buy Again
                </button>
                ${
                  order.pickupTicket
                    ? `<button type="button" class="secondary-button small-pill-btn" data-toggle-ticket="${escapeHtml(order.orderNumber)}">View Pickup Ticket</button>`
                    : ""
                }
              </div>
              <span class="history-order-total">Total: ${formatPeso(order.total)}</span>
            </footer>
          </article>
        `;
      })
      .join("");
  }

  function renderAccount() {
    const source = HM.state.user || HM.state.shipping;
    document.querySelector("#accountName").value = source.name || "";
    document.querySelector("#accountEmail").value = source.email || "";
    document.querySelector("#accountPhone").value = source.phone || "";

    closeInlineAddressEditor();
    renderSavedAddresses();
    renderBankDetails();
    renderPurchaseHistory();
  }

  function bindEvents() {
    // Account Details profile form
    const accountForm = document.querySelector("#accountForm");

    accountForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.querySelector("#accountName").value.trim();
      const email = document.querySelector("#accountEmail").value.trim();
      const phoneInput = document.querySelector("#accountPhone");
      const phone = phoneInput.value.trim() ? HM.utils.formatPHPhone(phoneInput.value) : "";
      phoneInput.value = phone;
      if (phone && !HM.utils.isValidPHPhone(phone)) {
        HM.utils.validatePHPhoneInput(phoneInput);
        phoneInput.reportValidity();
        HM.utils.showToast("Enter a valid PH mobile number (e.g. 0917 123 4567).");
        return;
      }

      HM.pages.auth.signInUser({ name, email, phone });

      const defaultAddr = HM.addresses.getDefault();
      if (defaultAddr) {
        HM.addresses.update(defaultAddr.id, {
          name: defaultAddr.name || name,
          email: email || defaultAddr.email,
          phone: phone || defaultAddr.phone,
        });
      }

      renderSavedAddresses();
      HM.utils.showToast("Account details saved");
    });

    accountForm?.addEventListener("click", (event) => {
      const editBtn = event.target.closest("[data-focus]");
      if (editBtn) {
        const input = document.querySelector(`#${editBtn.dataset.focus}`);
        if (input) {
          input.focus();
          input.select();
        }
      }
    });

    // Account Saved Addresses manager (Add / Edit / Set Default / Delete)
    document.querySelector("#openAddAddressBtn")?.addEventListener("click", () => {
      openInlineAddressEditor("");
    });

    document.querySelector("#cancelInlineAddressBtn")?.addEventListener("click", () => {
      closeInlineAddressEditor();
    });

    document.querySelector("#saveInlineAddressBtn")?.addEventListener("click", () => {
      const label = document.querySelector("#newAddrLabel").value.trim();
      const name =
        document.querySelector("#newAddrName").value.trim() ||
        document.querySelector("#accountName").value.trim();
      const newPhoneInput = document.querySelector("#newAddrPhone");
      const rawPhone =
        newPhoneInput.value.trim() || document.querySelector("#accountPhone").value.trim();
      const phone = rawPhone ? HM.utils.formatPHPhone(rawPhone) : "";
      if (newPhoneInput.value.trim()) newPhoneInput.value = phone;
      const address = document.querySelector("#newAddrAddress").value.trim();
      const makeDefault = Boolean(document.querySelector("#newAddrDefault")?.checked);

      if (!address) {
        HM.utils.showToast("Please enter a delivery address.");
        document.querySelector("#newAddrAddress")?.focus();
        return;
      }

      if (!phone || !HM.utils.isValidPHPhone(phone)) {
        HM.utils.showToast(
          "Enter a valid PH mobile number (e.g. 0917 123 4567 or +63 917 123 4567)."
        );
        newPhoneInput?.focus();
        return;
      }

      const email =
        document.querySelector("#accountEmail").value.trim() || HM.state.user?.email || "";

      if (inlineEditingAddressId) {
        HM.addresses.update(inlineEditingAddressId, {
          label,
          name,
          email,
          phone,
          address,
          makeDefault,
        });
        HM.utils.showToast("Address updated");
      } else {
        HM.addresses.add({
          label,
          name,
          email,
          phone,
          address,
          makeDefault,
        });
        HM.utils.showToast("New address added");
      }

      if (!document.querySelector("#accountPhone").value.trim() && phone) {
        document.querySelector("#accountPhone").value = phone;
      }

      closeInlineAddressEditor();
      renderSavedAddresses();
    });

    document.querySelector("#accountSavedAddressesList")?.addEventListener("click", (event) => {
      const defaultBtn = event.target.closest("[data-addr-default]");
      if (defaultBtn) {
        HM.addresses.setDefault(defaultBtn.dataset.addrDefault);
        renderSavedAddresses();
        HM.utils.showToast("Default shipping address updated");
        return;
      }

      const editBtn = event.target.closest("[data-addr-edit]");
      if (editBtn) {
        openInlineAddressEditor(editBtn.dataset.addrEdit);
        return;
      }

      const deleteBtn = event.target.closest("[data-addr-delete]");
      if (deleteBtn) {
        HM.addresses.remove(deleteBtn.dataset.addrDelete);
        closeInlineAddressEditor();
        renderSavedAddresses();
        HM.utils.showToast("Address removed");
      }
    });

    // Bank & Payment Details form
    const bankForm = document.querySelector("#bankForm");

    bankForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const gcashInput = document.querySelector("#bankGcash");
      const shopeeInput = document.querySelector("#bankShopeePay");
      const gcashNumber = gcashInput.value.trim() ? HM.utils.formatPHPhone(gcashInput.value) : "";
      const shopeePayNumber = shopeeInput.value.trim()
        ? HM.utils.formatPHPhone(shopeeInput.value)
        : "";
      gcashInput.value = gcashNumber;
      shopeeInput.value = shopeePayNumber;

      if (gcashNumber && !HM.utils.isValidPHPhone(gcashNumber)) {
        HM.utils.validatePHPhoneInput(gcashInput);
        gcashInput.reportValidity();
        HM.utils.showToast("Enter a valid PH mobile number for GCash (e.g. 0917 123 4567).");
        return;
      }

      if (shopeePayNumber && !HM.utils.isValidPHPhone(shopeePayNumber)) {
        HM.utils.validatePHPhoneInput(shopeeInput);
        shopeeInput.reportValidity();
        HM.utils.showToast("Enter a valid PH mobile number for ShopeePay (e.g. 0917 123 4567).");
        return;
      }

      const selectedDefaultPayment =
        document.querySelector('input[name="defaultPaymentMethod"]:checked')?.value ||
        "Cash on Delivery";

      HM.state.bankDetails = {
        bankName: document.querySelector("#bankName").value.trim(),
        accountName: document.querySelector("#bankAccountName").value.trim(),
        accountNumber: document.querySelector("#bankAccountNumber").value.trim(),
        gcashNumber,
        shopeePayNumber,
        cardNumber: document.querySelector("#bankCardNumber").value.trim(),
        cardExpiry: document.querySelector("#bankCardExpiry").value.trim(),
        defaultPaymentMethod: selectedDefaultPayment,
      };
      HM.saveSession();
      HM.utils.showToast("Payment details & default method saved");
    });

    document.querySelector("#clearBankDetailsBtn")?.addEventListener("click", () => {
      HM.clearBankDetails();
      renderBankDetails();
      HM.utils.showToast("Banking information cleared");
    });

    bankForm?.addEventListener("click", (event) => {
      const editBtn = event.target.closest("[data-focus]");
      if (editBtn) {
        const input = document.querySelector(`#${editBtn.dataset.focus}`);
        if (input) {
          input.focus();
          input.select();
        }
      }
    });

    // Purchase History status filter pills
    document.querySelector("#historyFilterNav")?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-status]");
      if (!btn) return;
      HM.state.historyFilter = btn.dataset.status;
      renderPurchaseHistory();
    });

    // Purchase History "Buy Again" & "View Pickup Ticket" buttons
    document.querySelector("#purchaseHistoryList")?.addEventListener("click", (event) => {
      const toggleTicketBtn = event.target.closest("[data-toggle-ticket]");
      if (toggleTicketBtn) {
        const orderNo = toggleTicketBtn.dataset.toggleTicket;
        const drawer = document.querySelector(`[data-ticket-drawer="${orderNo}"]`);
        if (drawer) {
          drawer.hidden = !drawer.hidden;
          toggleTicketBtn.textContent = drawer.hidden
            ? "View Pickup Ticket"
            : "Hide Pickup Ticket";
        }
        return;
      }

      const reorderBtn = event.target.closest("[data-reorder]");
      if (!reorderBtn) return;

      const order = HM.state.purchaseHistory.find(
        (entry) => entry.orderNumber === reorderBtn.dataset.reorder
      );
      if (!order) return;

      let addedCount = 0;
      order.items.forEach((item) => {
        const product = HM.catalog.productById.get(item.id) || {
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image,
          isCard: Boolean(item.isCard),
          color: item.color || "green",
          tag: item.tag || "HIGH MARKET",
          section: "packs",
          game: "pokemon",
        };
        HM.pages.cart.addToCart(product, item.quantity || 1);
        addedCount += item.quantity || 1;
      });

      HM.utils.showToast(`Added ${addedCount} item${addedCount === 1 ? "" : "s"} to My Cart`);
      HM.router.setPage("cart");
    });
  }

  HM.pages.account = {
    renderAccount,
    renderSavedAddresses,
    renderBankDetails,
    renderPurchaseHistory,
    bindEvents,
  };
})();
