/**
 * Checkout page, shared Order Processing choreography, and Order Placed confirmation.
 * Delegates shipping/card setup to HM.pages.shipping, pre-orders to HM.pages.preorders,
 * and digital pickup tickets to HM.pickupTicket.
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});
  HM.pages = HM.pages || {};

  let processingTimers = [];
  let isProcessingOrder = false;

  function cancelProcessing() {
    processingTimers.forEach((id) => clearTimeout(id));
    processingTimers = [];
    isProcessingOrder = false;
  }

  function setProcessingStepState(stepName, state) {
    const el = document.querySelector(`#processingSteps [data-step="${stepName}"]`);
    if (!el) return;
    el.classList.remove("is-active", "is-done");
    if (state) {
      el.classList.add(state);
    }
  }

  /**
   * Shared 5-stage animated order processing runner used by both
   * standard Checkout and Pre-Order Reservation flows.
   */
  function runProcessingFlow({
    initialTitle,
    meta,
    initialNote,
    completeTitle,
    completeNote,
    timings = [90, 900, 1750, 2480, 3050],
    progressMarks = ["36%", "70%", "92%"],
    onFinalize,
  }) {
    if (isProcessingOrder) return;
    cancelProcessing();
    isProcessingOrder = true;

    const shell = document.querySelector("#processingShell");
    const titleEl = document.querySelector("#processingTitle");
    const metaEl = document.querySelector("#processingMeta");
    const noteEl = document.querySelector("#processingNote");
    const progressFill = document.querySelector("#processingProgressFill");

    if (shell) shell.classList.remove("is-complete");
    if (titleEl) titleEl.textContent = initialTitle;
    if (metaEl) metaEl.textContent = meta;
    if (noteEl) noteEl.textContent = initialNote;
    if (progressFill) {
      progressFill.style.transition = "none";
      progressFill.style.width = "6%";
      void progressFill.offsetWidth;
      progressFill.style.transition = "";
    }

    setProcessingStepState("verify", "is-active");
    setProcessingStepState("payment", "");
    setProcessingStepState("finalize", "");

    HM.router.setPage("processingOrder");

    const [t1, t2, t3, t4, t5] = timings;
    const [p1, p2, p3] = progressMarks;

    processingTimers.push(
      setTimeout(() => {
        if (progressFill) progressFill.style.width = p1;
      }, t1)
    );

    processingTimers.push(
      setTimeout(() => {
        setProcessingStepState("verify", "is-done");
        setProcessingStepState("payment", "is-active");
        if (progressFill) progressFill.style.width = p2;
      }, t2)
    );

    processingTimers.push(
      setTimeout(() => {
        setProcessingStepState("payment", "is-done");
        setProcessingStepState("finalize", "is-active");
        if (progressFill) progressFill.style.width = p3;
      }, t3)
    );

    processingTimers.push(
      setTimeout(() => {
        setProcessingStepState("finalize", "is-done");
        if (progressFill) progressFill.style.width = "100%";
        if (shell) shell.classList.add("is-complete");
        if (titleEl) titleEl.textContent = completeTitle;
        if (noteEl) noteEl.textContent = completeNote;
      }, t4)
    );

    processingTimers.push(
      setTimeout(() => {
        if (typeof onFinalize === "function") {
          onFinalize();
        }
        isProcessingOrder = false;
        processingTimers = [];
        HM.router.setPage("orderPlaced");
      }, t5)
    );
  }

  function renderCheckout() {
    const { escapeHtml, formatPeso } = HM.utils;
    const entries = HM.pages.cart.getSelectedCartItems();
    const isPickup = HM.state.fulfillmentMethod === "pickup";
    const activeAddress = HM.addresses.getActiveCheckout();
    const shipping = activeAddress || HM.state.shipping;
    const isDefault = Boolean(activeAddress && activeAddress.id === HM.state.defaultAddressId);

    // Sync Delivery vs. Pick Up in Store toggle
    document.querySelectorAll("#fulfillmentToggle [data-fulfillment]").forEach((btn) => {
      const active = btn.dataset.fulfillment === (isPickup ? "pickup" : "delivery");
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-checked", String(active));
    });

    const deliveryCard = document.querySelector("#checkoutDeliveryCard");
    const pickupCard = document.querySelector("#storePickupCard");
    const switcher = document.querySelector("#checkoutAddressSwitcher");
    const cashLabel = document.querySelector("#checkoutCashLabel");

    if (deliveryCard) {
      deliveryCard.hidden = isPickup;
      deliveryCard.classList.toggle("is-default", Boolean(shipping.address && isDefault));
    }
    if (pickupCard) {
      pickupCard.hidden = !isPickup;
    }
    if (cashLabel) {
      cashLabel.textContent = isPickup ? "Pay at Store Counter" : "Cash on Delivery";
    }

    const contactParts = [shipping.email || HM.state.user?.email || "", shipping.phone || ""]
      .filter(Boolean)
      .join(" · ");

    document.querySelector("#checkoutAddress").innerHTML = shipping.address
      ? `
        <div class="saved-address-card-top">
          ${activeAddress?.label ? `<span class="address-label-badge">${escapeHtml(activeAddress.label)}</span>` : ""}
          ${isDefault ? '<span class="default-pill-badge">Default</span>' : ""}
        </div>
        <strong class="saved-address-recipient">${escapeHtml(shipping.name || HM.state.user?.name || "Recipient")}</strong>
        <p class="saved-address-line">${escapeHtml(shipping.address)}</p>
        ${contactParts ? `<span class="saved-address-phone">${escapeHtml(contactParts)}</span>` : ""}
      `
      : '<span class="saved-address-phone">No shipping details added yet. Click Edit to add your address and phone number.</span>';

    const savedList = HM.addresses.getAll();
    if (switcher) {
      if (!isPickup && savedList.length > 1) {
        switcher.hidden = false;
        switcher.innerHTML = `
          <span class="checkout-switcher-label">Switch saved address:</span>
          <div class="checkout-switcher-pills">
            ${savedList
              .map((addr) => {
                const selected = activeAddress?.id === addr.id;
                const defTag = addr.id === HM.state.defaultAddressId ? " (Default)" : "";
                return `
                  <button
                    type="button"
                    class="checkout-address-pill ${selected ? "selected" : ""}"
                    data-checkout-address="${escapeHtml(addr.id)}"
                    aria-pressed="${selected}"
                  >
                    ${escapeHtml(addr.label || "Address")}${escapeHtml(defTag)}
                  </button>
                `;
              })
              .join("")}
          </div>
        `;
      } else {
        switcher.hidden = true;
        switcher.innerHTML = "";
      }
    }

    // Sync payment method selection, card preview hint, and Default badge
    const bank = HM.state.bankDetails || {};
    const hasCard = HM.pages.shipping.hasCardOrBankingDetails();
    const cardHintEl = document.querySelector("#checkoutCardHint");
    if (cardHintEl) {
      if (bank.cardNumber) {
        cardHintEl.textContent = bank.cardExpiry
          ? `${bank.cardNumber} · Exp ${bank.cardExpiry}`
          : bank.cardNumber;
      } else if (bank.bankName && bank.accountNumber) {
        cardHintEl.textContent = `${bank.bankName} · ${bank.accountNumber}`;
      } else {
        cardHintEl.textContent = "No card details saved — select to add";
      }
    }

    let selectedPayment =
      HM.state.selectedCheckoutPayment ||
      bank.defaultPaymentMethod ||
      "Cash on Delivery";
    if (selectedPayment === "Credit Card or Debit Card" && !hasCard) {
      selectedPayment = "Cash on Delivery";
    }
    HM.state.selectedCheckoutPayment = "";

    document.querySelectorAll('input[name="payment"]').forEach((radio) => {
      radio.checked = radio.value === selectedPayment;
    });
    document.querySelectorAll("[data-default-payment-badge]").forEach((badge) => {
      badge.hidden = badge.dataset.defaultPaymentBadge !== bank.defaultPaymentMethod;
    });

    const itemCount = entries.reduce((sum, entry) => sum + entry.quantity, 0);
    const countEl = document.querySelector("#checkoutItemCount");
    if (countEl) {
      countEl.textContent = itemCount === 1 ? "1 item" : `${itemCount} items`;
    }

    const fulfillmentEl = document.querySelector("#checkoutFulfillmentSummary");
    if (fulfillmentEl) {
      fulfillmentEl.textContent = isPickup ? "Cubao Pickup · FREE" : "Standard Delivery";
    }

    const paymentSummaryEl = document.querySelector("#checkoutPaymentSummary");
    if (paymentSummaryEl) {
      paymentSummaryEl.textContent =
        isPickup && selectedPayment === "Cash on Delivery"
          ? "Pay at Store Counter"
          : selectedPayment;
    }

    document.querySelector("#checkoutItems").innerHTML = entries.length
      ? entries
          .map(
            ({ product, quantity }) => `
              <div class="checkout-item checkout-item--receipt">
                <div class="checkout-thumb checkout-thumb--receipt">
                  ${HM.productCard.createThumbnailMarkup(product)}
                </div>
                <div class="checkout-item-name">
                  <strong>${escapeHtml(product.name)}</strong>
                  <span>${formatPeso(product.price)} × ${quantity}</span>
                </div>
                <strong class="checkout-item-price">${formatPeso(product.price * quantity)}</strong>
              </div>
            `
          )
          .join("")
      : '<p class="empty-state">Your cart is empty.</p>';

    const total = HM.pages.cart.getCartTotal(entries);
    const subtotalEl = document.querySelector("#checkoutSubtotal");
    if (subtotalEl) subtotalEl.textContent = formatPeso(total);
    document.querySelector("#checkoutTotal").textContent = formatPeso(total);
  }

  function startOrderProcessing(paymentMethod, fulfillmentMethod = "delivery") {
    const isPickup = fulfillmentMethod === "pickup";
    const resolvedPayment =
      isPickup && paymentMethod === "Cash on Delivery"
        ? "Pay at Store Counter"
        : paymentMethod;

    const entries = HM.pages.cart.getSelectedCartItems();
    const total = HM.pages.cart.getCartTotal(entries);
    const itemCount = entries.reduce((sum, entry) => sum + entry.quantity, 0);

    runProcessingFlow({
      initialTitle: isPickup
        ? "Generating your Cubao pickup ticket..."
        : "Processing your order...",
      meta: `${itemCount} item${itemCount === 1 ? "" : "s"} · ${resolvedPayment} · ${HM.utils.formatPeso(total)}`,
      initialNote: "Please keep this page open while we confirm your order.",
      completeTitle: isPickup ? "Pickup ticket ready!" : "Order confirmed!",
      completeNote: "Redirecting to your confirmation...",
      timings: [90, 900, 1750, 2480, 3050],
      progressMarks: ["36%", "70%", "92%"],
      onFinalize() {
        const orderDate = new Date().toLocaleDateString("en-PH", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });

        HM.state.orderNumber = `HM-${Date.now().toString().slice(-6)}`;
        const itemsSummary = entries
          .map(({ product, quantity }) => `${product.name} ×${quantity}`)
          .join(", ");

        const pickupInfo = HM.CONFIG.storePickup;
        const ticketSuffix = String(Math.floor(1000 + Math.random() * 9000));
        const pickupTicket = isPickup
          ? {
              code: `HM-CUBAO-${ticketSuffix}`,
              orderNumber: HM.state.orderNumber,
              date: orderDate,
              branch: pickupInfo.branch,
              address: pickupInfo.address,
              hours: pickupInfo.hours,
              customerName:
                HM.state.user?.name || HM.state.shipping.name || "High Market Customer",
              customerPhone: HM.state.user?.phone || HM.state.shipping.phone || "",
              paymentMethod: resolvedPayment,
              total,
              itemCount,
              itemsSummary,
            }
          : null;

        HM.state.purchaseHistory.unshift({
          orderNumber: HM.state.orderNumber,
          date: orderDate,
          status: isPickup ? "Ready for Pickup" : "Processing",
          fulfillmentMethod: isPickup ? "pickup" : "delivery",
          pickupTicket,
          paymentMethod: resolvedPayment,
          total,
          items: entries.map(({ product, quantity }) => ({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity,
            image: product.image || "",
            isCard: Boolean(product.isCard),
            color: product.color || "green",
            tag: product.tag || product.type || "HIGH MARKET",
          })),
        });
        HM.saveSession();

        HM.pages.cart.removeCheckedOutItems(entries);

        const headingEl = document.querySelector("#orderPlacedView h1");
        if (headingEl) headingEl.textContent = "Order Placed Successfully!";

        document.querySelector("#orderPlacedMessage").textContent = isPickup
          ? `Order ${HM.state.orderNumber} · Store Pickup (Cubao) · ${resolvedPayment}`
          : `Order ${HM.state.orderNumber} · Payment: ${resolvedPayment}`;

        const ticketContainer = document.querySelector("#pickupTicketContainer");
        if (ticketContainer) {
          if (pickupTicket) {
            ticketContainer.innerHTML = HM.pickupTicket.buildMarkup(pickupTicket);
            ticketContainer.hidden = false;
          } else {
            ticketContainer.innerHTML = "";
            ticketContainer.hidden = true;
          }
        }
      },
    });
  }

  function bindEvents() {
    document.querySelector("#checkoutAddAddressBtn")?.addEventListener("click", () => {
      HM.state.editingAddressId = "new";
      HM.state.shippingReturnPage = "checkout";
      HM.state.postShippingRedirect = "checkout";
      HM.router.setPage("shipping");
    });

    document.querySelector("#checkoutEditAddressBtn")?.addEventListener("click", () => {
      HM.state.editingAddressId = HM.addresses.getActiveCheckout()?.id || "";
      HM.state.shippingReturnPage = "checkout";
      HM.state.postShippingRedirect = "checkout";
    });

    document.querySelector("#checkoutAddressSwitcher")?.addEventListener("click", (event) => {
      const pill = event.target.closest("[data-checkout-address]");
      if (!pill) return;
      HM.addresses.selectCheckout(pill.dataset.checkoutAddress);
      renderCheckout();
      HM.utils.showToast("Delivery address selected");
    });

    // Redirect to Add Card page when selecting Credit/Debit Card with no saved card/banking details
    document.querySelectorAll('input[name="payment"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        if (!radio.checked) return;
        const paymentSummaryEl = document.querySelector("#checkoutPaymentSummary");
        if (paymentSummaryEl) {
          const isPickup = HM.state.fulfillmentMethod === "pickup";
          paymentSummaryEl.textContent =
            isPickup && radio.value === "Cash on Delivery"
              ? "Pay at Store Counter"
              : radio.value;
        }
        if (
          radio.value === "Credit Card or Debit Card" &&
          !HM.pages.shipping.hasCardOrBankingDetails()
        ) {
          HM.state.cardSetupReturnPage = "checkout";
          HM.utils.showToast("Please add your card or banking details first.");
          HM.router.setPage("cardSetup");
        }
      });
    });

    // Delivery vs. Pick Up in Store (Cubao) toggle
    document.querySelector("#fulfillmentToggle")?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-fulfillment]");
      if (!btn) return;
      HM.state.fulfillmentMethod = btn.dataset.fulfillment === "pickup" ? "pickup" : "delivery";
      renderCheckout();
    });

    document.querySelector("#confirmOrder")?.addEventListener("click", () => {
      if (!HM.state.user) {
        HM.router.setPage("checkout");
        return;
      }

      if (HM.pages.cart.getSelectedCartItems().length === 0) {
        HM.utils.showToast("Select at least one product in My Cart to checkout.");
        HM.router.setPage("cart");
        return;
      }

      const fulfillmentMethod = HM.state.fulfillmentMethod === "pickup" ? "pickup" : "delivery";

      if (fulfillmentMethod === "delivery" && !HM.pages.shipping.hasCompleteShipping()) {
        HM.state.shippingReturnPage = "checkout";
        HM.state.postShippingRedirect = "checkout";
        HM.state.editingAddressId = "";
        HM.router.setPage("shipping");
        HM.utils.showToast("Add your shipping address and phone number to continue.");
        return;
      }

      const selectedRadio = document.querySelector('input[name="payment"]:checked');
      const paymentMethod = selectedRadio ? selectedRadio.value : "Cash on Delivery";

      if (
        paymentMethod === "Credit Card or Debit Card" &&
        !HM.pages.shipping.hasCardOrBankingDetails()
      ) {
        HM.utils.showToast("Please add your card or banking details first.");
        HM.router.setPage("cardSetup");
        return;
      }

      startOrderProcessing(paymentMethod, fulfillmentMethod);
    });
  }

  HM.pages.checkout = {
    renderCheckout,
    runProcessingFlow,
    cancelProcessing,
    bindEvents,
    // Backward-compatible delegators for callers referencing HM.pages.checkout.*
    renderShipping: () => HM.pages.shipping.renderShipping(),
    renderCardSetup: () => HM.pages.shipping.renderCardSetup(),
    getPreorderItems: () => HM.pages.preorders.getPreorderItems(),
    addToPreorderBag: (...args) => HM.pages.preorders.addToPreorderBag(...args),
    updatePreorderQty: (...args) => HM.pages.preorders.updatePreorderQty(...args),
    removeFromPreorderBag: (...args) => HM.pages.preorders.removeFromPreorderBag(...args),
    clearPreorderBag: () => HM.pages.preorders.clearPreorderBag(),
    syncPreorderQueueUI: () => HM.pages.preorders.syncPreorderQueueUI(),
    openPreorderReserve: (...args) => HM.pages.preorders.openPreorderReserve(...args),
    renderPreorderReserve: () => HM.pages.preorders.renderPreorderReserve(),
    buildPickupTicketMarkup: (ticket) => HM.pickupTicket.buildMarkup(ticket),
  };
})();
