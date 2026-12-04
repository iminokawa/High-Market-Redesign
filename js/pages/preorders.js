/**
 * Pre-Order Queue Bar & Multi-Item Reservation Slip flow:
 * manages the pre-order bag, deposit vs. full pay toggle, quick-add catalog,
 * and reservation pass generation.
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});
  HM.pages = HM.pages || {};

  function getPreorderItems() {
    return [...HM.state.preorderBag.values()];
  }

  function getPreorderTotal(items) {
    return items.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  }

  function summarizePreorderReleases(items) {
    const uniqueDates = [...new Set(items.map((e) => e.product.releaseDate).filter(Boolean))];
    if (uniqueDates.length === 0) return "TBA";
    if (uniqueDates.length === 1) return uniqueDates[0];
    return `${uniqueDates.length} release dates (${uniqueDates[0]} + ${uniqueDates.length - 1} more)`;
  }

  function syncPreorderQueueUI() {
    const { formatPeso } = HM.utils;
    const items = getPreorderItems();
    const totalQty = items.reduce((sum, entry) => sum + entry.quantity, 0);
    const totalAmount = getPreorderTotal(items);
    const depositAmount = Math.round(totalAmount * 0.2);

    const navBadge = document.querySelector("#preorderQueueCount");
    if (navBadge) {
      navBadge.textContent = String(totalQty);
      navBadge.hidden = totalQty === 0;
    }

    const bar = document.querySelector("#preorderQueueBar");
    const summaryEl = document.querySelector("#preorderQueueSummary");
    const subEl = document.querySelector("#preorderQueueSub");
    const proceedBtn = document.querySelector("#proceedPreorderQueueBtn");

    if (bar) {
      bar.hidden = items.length === 0;
    }
    if (summaryEl) {
      const productLabel = items.length === 1 ? "1 title" : `${items.length} titles`;
      const unitLabel = totalQty === 1 ? "1 unit" : `${totalQty} units`;
      summaryEl.textContent = `${unitLabel} queued (${productLabel})`;
    }
    if (subEl) {
      subEl.textContent =
        items.length > 0
          ? `Est. Total ${formatPeso(totalAmount)} · 20% Deposit ${formatPeso(depositAmount)}`
          : "";
    }
    if (proceedBtn) {
      proceedBtn.textContent =
        totalQty > 0 ? `Proceed to Pre-Order (${totalQty})` : "Proceed to Pre-Order";
    }

    document.querySelectorAll("[data-preorder]").forEach((btn) => {
      const qty = HM.state.preorderBag.get(btn.dataset.preorder)?.quantity || 0;
      btn.classList.toggle("is-queued", qty > 0);
      btn.textContent = qty > 0 ? `Queued ×${qty} +` : "+ Pre-Order";
    });
  }

  function addToPreorderBag(product, quantity = 1, { silent = false } = {}) {
    if (!product) return;
    const qtyToAdd = Math.max(1, Number(quantity) || 1);
    const existing = HM.state.preorderBag.get(product.id);
    const nextQty = (existing?.quantity || 0) + qtyToAdd;
    HM.state.preorderBag.set(product.id, { product, quantity: nextQty });
    syncPreorderQueueUI();

    if (!silent) {
      const totalQty = getPreorderItems().reduce((sum, entry) => sum + entry.quantity, 0);
      HM.utils.showToast(
        `Added to Pre-Order Queue (${totalQty} ${totalQty === 1 ? "item" : "items"} queued)`
      );
    }
  }

  function updatePreorderQty(productId, delta) {
    const entry = HM.state.preorderBag.get(productId);
    if (!entry) return;
    const nextQty = entry.quantity + delta;
    if (nextQty > 0) {
      HM.state.preorderBag.set(productId, { ...entry, quantity: nextQty });
    } else {
      HM.state.preorderBag.delete(productId);
    }
    syncPreorderQueueUI();
    if (HM.state.page === "preorderReserve") {
      renderPreorderReserve();
    }
  }

  function removeFromPreorderBag(productId) {
    HM.state.preorderBag.delete(productId);
    syncPreorderQueueUI();
    if (HM.state.page === "preorderReserve") {
      renderPreorderReserve();
    }
  }

  function clearPreorderBag() {
    HM.state.preorderBag.clear();
    syncPreorderQueueUI();
    if (HM.state.page === "preorderReserve") {
      renderPreorderReserve();
    }
  }

  function openPreorderReserve(product = null, quantity = 1) {
    if (product) {
      addToPreorderBag(product, quantity, { silent: true });
    }
    if (HM.state.preorderBag.size === 0) {
      HM.utils.showToast("Add at least one Pre-Order item first.");
      HM.router.setPage("preorders");
      return;
    }
    HM.router.setPage("preorderReserve");
  }

  function renderPreorderReserve() {
    const { escapeHtml, formatPeso } = HM.utils;
    const entries = getPreorderItems();
    const totalQty = entries.reduce((sum, entry) => sum + entry.quantity, 0);
    const isPickup = HM.state.preorderFulfillment === "pickup";
    const isDeposit = HM.state.preorderPlan !== "full";

    document.querySelectorAll("#preorderFulfillmentToggle [data-pre-fulfillment]").forEach((btn) => {
      const active = btn.dataset.preFulfillment === (isPickup ? "pickup" : "delivery");
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-checked", String(active));
    });

    document.querySelectorAll("#preorderPlanToggle [data-pre-plan]").forEach((btn) => {
      const active = btn.dataset.prePlan === (isDeposit ? "deposit" : "full");
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-checked", String(active));
    });

    const contactCard = document.querySelector("#preorderContactCard");
    const activeAddress = HM.addresses.getActiveCheckout();
    const pickupInfo = HM.CONFIG.storePickup;
    if (contactCard) {
      if (isPickup) {
        contactCard.innerHTML = `
          <div class="address-summary">
            <div class="saved-address-card-top">
              <span class="address-label-badge">RELEASE-DAY PICKUP</span>
              <span class="default-pill-badge">FREE · CUBAO</span>
            </div>
            <strong class="saved-address-recipient">${escapeHtml(pickupInfo.branch)}</strong>
            <p class="saved-address-line">${escapeHtml(pickupInfo.address)}</p>
            <span class="saved-address-phone">${escapeHtml(pickupInfo.hours)} · We'll notify ${escapeHtml(HM.state.user?.email || HM.state.user?.phone || "you")} when stock arrives.</span>
          </div>
        `;
      } else {
        const addrText =
          activeAddress?.address || HM.state.shipping.address || "No delivery address saved yet";
        const phoneText =
          activeAddress?.phone || HM.state.shipping.phone || HM.state.user?.phone || "";
        const emailText =
          activeAddress?.email || HM.state.shipping.email || HM.state.user?.email || "";
        contactCard.innerHTML = `
          <div class="address-summary">
            <div class="saved-address-card-top">
              <span class="address-label-badge">RELEASE DELIVERY</span>
              ${activeAddress?.label ? `<span class="default-pill-badge">${escapeHtml(activeAddress.label)}</span>` : ""}
            </div>
            <strong class="saved-address-recipient">${escapeHtml(activeAddress?.name || HM.state.user?.name || "Recipient")}</strong>
            <p class="saved-address-line">${escapeHtml(addrText)}</p>
            <span class="saved-address-phone">${escapeHtml([emailText, phoneText].filter(Boolean).join(" · "))} · Arrival alert enabled</span>
          </div>
        `;
      }
    }

    const bank = HM.state.bankDetails || {};
    const preCardHint = document.querySelector("#preorderCardHint");
    if (preCardHint) {
      if (bank.cardNumber) {
        preCardHint.textContent = bank.cardExpiry
          ? `${bank.cardNumber} · Exp ${bank.cardExpiry}`
          : bank.cardNumber;
      } else {
        preCardHint.textContent = "No card details saved — select to add";
      }
    }

    // Inline quick-add list of all Pre-Order catalog items
    const quickAddList = document.querySelector("#preorderQuickAddList");
    if (quickAddList) {
      quickAddList.innerHTML = HM.catalog.preorders
        .map((product) => {
          const queuedQty = HM.state.preorderBag.get(product.id)?.quantity || 0;
          return `
            <div class="preorder-quick-item ${queuedQty > 0 ? "is-in-slip" : ""}">
              <div class="checkout-thumb--receipt">
                ${HM.productCard.createThumbnailMarkup(product)}
              </div>
              <div class="preorder-quick-copy">
                <strong title="${escapeHtml(product.name)}">${escapeHtml(product.name)}</strong>
                <span>${formatPeso(product.price)}${product.releaseDate ? ` · Est. ${escapeHtml(product.releaseDate)}` : ""}</span>
              </div>
              <button
                type="button"
                class="checkout-edit-btn preorder-quick-btn ${queuedQty > 0 ? "is-in-slip" : ""}"
                data-pre-quick-add="${escapeHtml(product.id)}"
              >
                ${queuedQty > 0 ? `In Slip (×${queuedQty}) +` : "+ Add"}
              </button>
            </div>
          `;
        })
        .join("");
    }

    const itemTotal = getPreorderTotal(entries);
    const dueToday = isDeposit ? Math.round(itemTotal * 0.2) : itemTotal;
    const balanceDue = Math.max(0, itemTotal - dueToday);

    const slipCountEl = document.querySelector("#preorderSlipCount");
    if (slipCountEl) {
      slipCountEl.textContent = totalQty === 1 ? "1 item" : `${totalQty} items`;
    }

    const releaseEl = document.querySelector("#preorderSlipRelease");
    if (releaseEl) {
      releaseEl.textContent = entries.length ? summarizePreorderReleases(entries) : "—";
    }

    const slipItemsEl = document.querySelector("#preorderSlipItems");
    if (slipItemsEl) {
      slipItemsEl.innerHTML = entries.length
        ? entries
            .map(
              ({ product, quantity }) => `
                <div class="checkout-item--receipt preorder-slip-row">
                  <div class="checkout-thumb--receipt">
                    ${HM.productCard.createThumbnailMarkup(product)}
                  </div>
                  <div class="checkout-item-name">
                    <strong>${escapeHtml(product.name)}</strong>
                    <span>${formatPeso(product.price)}${product.releaseDate ? ` · Est. ${escapeHtml(product.releaseDate)}` : ""}</span>
                  </div>
                  <div class="preorder-slip-controls">
                    <div class="qty-stepper qty-stepper--compact" aria-label="Quantity for ${escapeHtml(product.name)}">
                      <button type="button" data-pre-dec="${escapeHtml(product.id)}" aria-label="Decrease quantity">
                        <img src="assets/figma/remove-circle.svg" alt="" />
                      </button>
                      <span class="qty-value">${quantity}</span>
                      <button type="button" data-pre-inc="${escapeHtml(product.id)}" aria-label="Increase quantity">
                        <img src="assets/figma/add-circle.svg" alt="" />
                      </button>
                    </div>
                    <button
                      type="button"
                      class="cart-remove-link"
                      data-pre-remove="${escapeHtml(product.id)}"
                      aria-label="Remove ${escapeHtml(product.name)} from pre-order"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              `
            )
            .join("")
        : '<p class="receipt-empty-hint">Your Pre-Order slip is empty. Add items on the left or browse Pre-Orders.</p>';
    }

    document.querySelector("#preorderItemTotal").textContent = formatPeso(itemTotal);
    document.querySelector("#preorderSlipFulfillment").textContent = isPickup
      ? "Cubao Store Pickup · FREE"
      : "Delivery on Release";
    document.querySelector("#preorderSlipPlan").textContent = isDeposit
      ? "20% Reservation Deposit"
      : "Full Payment Now";
    document.querySelector("#preorderBalanceDue").textContent = formatPeso(balanceDue);
    document.querySelector("#preorderDueToday").textContent = formatPeso(dueToday);

    const confirmBtn = document.querySelector("#confirmPreorderBtn");
    if (confirmBtn) {
      confirmBtn.disabled = entries.length === 0;
      confirmBtn.textContent =
        totalQty > 1 ? `Confirm Pre-Order (${totalQty} items)` : "Confirm Pre-Order";
    }
  }

  function startPreorderProcessing(paymentMethod) {
    const entries = getPreorderItems();
    if (entries.length === 0) return;

    const totalQty = entries.reduce((sum, entry) => sum + entry.quantity, 0);
    const isPickup = HM.state.preorderFulfillment === "pickup";
    const isDeposit = HM.state.preorderPlan !== "full";
    const itemTotal = getPreorderTotal(entries);
    const dueToday = isDeposit ? Math.round(itemTotal * 0.2) : itemTotal;
    const balanceDue = Math.max(0, itemTotal - dueToday);
    const releaseSummary = summarizePreorderReleases(entries);

    const label =
      entries.length === 1
        ? `${entries[0].product.name} ×${entries[0].quantity}`
        : `${totalQty} items (${entries.length} titles)`;

    HM.pages.checkout.runProcessingFlow({
      initialTitle:
        entries.length > 1
          ? "Reserving your pre-order bundle..."
          : "Reserving your pre-order allocation...",
      meta: `${label} · ${isDeposit ? "20% Deposit" : "Full Pay"} · ${HM.utils.formatPeso(dueToday)}`,
      initialNote: "Locking in your High Market pre-order reservation pass.",
      completeTitle: "Pre-Order reserved!",
      completeNote: "Preparing your reservation pass...",
      timings: [90, 850, 1650, 2350, 2900],
      progressMarks: ["38%", "72%", "92%"],
      onFinalize() {
        const orderDate = new Date().toLocaleDateString("en-PH", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });

        HM.state.orderNumber = `HM-${Date.now().toString().slice(-6)}`;
        const passCode = `HM-PRE-${Math.floor(1000 + Math.random() * 9000)}`;
        const pickupInfo = HM.CONFIG.storePickup;
        const activeAddress = HM.addresses.getActiveCheckout();
        const itemsSummary = entries
          .map(({ product, quantity }) => `${product.name} ×${quantity}`)
          .join(", ");

        const reservationPass = {
          isPreorder: true,
          code: passCode,
          orderNumber: HM.state.orderNumber,
          date: orderDate,
          releaseDate: releaseSummary,
          fulfillment: isPickup ? "pickup" : "delivery",
          planLabel: isDeposit ? "20% Deposit" : "Paid in Full",
          dueToday,
          balanceDue,
          branch: isPickup ? pickupInfo.branch : "Release-Day Delivery",
          address: isPickup
            ? pickupInfo.address
            : activeAddress?.address || HM.state.shipping.address || "Saved shipping address",
          hours: isPickup ? pickupInfo.hours : "",
          customerName: HM.state.user?.name || HM.state.shipping.name || "High Market Customer",
          customerPhone: HM.state.user?.phone || HM.state.shipping.phone || "",
          paymentMethod,
          total: itemTotal,
          itemCount: totalQty,
          itemsSummary,
        };

        HM.state.purchaseHistory.unshift({
          orderNumber: HM.state.orderNumber,
          date: orderDate,
          status: "Pre-Order Reserved",
          isPreorder: true,
          fulfillmentMethod: isPickup ? "pickup" : "delivery",
          pickupTicket: reservationPass,
          paymentMethod: `${paymentMethod} (${isDeposit ? "20% Deposit" : "Full Pay"})`,
          total: itemTotal,
          items: entries.map(({ product, quantity }) => ({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity,
            image: product.image || "",
            isCard: Boolean(product.isCard),
            color: product.color || "green",
            tag: `PRE-ORDER · EST. ${product.releaseDate || "TBA"}`,
          })),
        });
        HM.saveSession();

        HM.state.preorderBag.clear();
        syncPreorderQueueUI();

        const headingEl = document.querySelector("#orderPlacedView h1");
        if (headingEl) headingEl.textContent = "Pre-Order Reserved!";

        document.querySelector("#orderPlacedMessage").textContent =
          `Pass ${passCode} · ${totalQty} ${totalQty === 1 ? "item" : "items"} · Due Today: ${HM.utils.formatPeso(dueToday)}`;

        const ticketContainer = document.querySelector("#pickupTicketContainer");
        if (ticketContainer) {
          ticketContainer.innerHTML = HM.pickupTicket.buildMarkup(reservationPass);
          ticketContainer.hidden = false;
        }
      },
    });
  }

  function bindEvents() {
    document.querySelector("#clearPreorderQueueBtn")?.addEventListener("click", () => {
      clearPreorderBag();
      HM.utils.showToast("Pre-Order queue cleared");
    });

    document.querySelector("#proceedPreorderQueueBtn")?.addEventListener("click", () => {
      openPreorderReserve();
    });

    document.querySelector("#preorderFulfillmentToggle")?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-pre-fulfillment]");
      if (!btn) return;
      HM.state.preorderFulfillment = btn.dataset.preFulfillment === "pickup" ? "pickup" : "delivery";
      renderPreorderReserve();
    });

    document.querySelector("#preorderPlanToggle")?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-pre-plan]");
      if (!btn) return;
      HM.state.preorderPlan = btn.dataset.prePlan === "full" ? "full" : "deposit";
      renderPreorderReserve();
    });

    document.querySelector("#preorderQuickAddList")?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-pre-quick-add]");
      if (!btn) return;
      const product = HM.catalog.productById.get(btn.dataset.preQuickAdd);
      if (!product) return;
      addToPreorderBag(product, 1, { silent: true });
      renderPreorderReserve();
      HM.utils.showToast(`Added ${product.name} to Pre-Order slip`);
    });

    document.querySelector("#preorderSlipItems")?.addEventListener("click", (event) => {
      const decBtn = event.target.closest("[data-pre-dec]");
      if (decBtn) {
        updatePreorderQty(decBtn.dataset.preDec, -1);
        return;
      }
      const incBtn = event.target.closest("[data-pre-inc]");
      if (incBtn) {
        updatePreorderQty(incBtn.dataset.preInc, 1);
        return;
      }
      const removeBtn = event.target.closest("[data-pre-remove]");
      if (removeBtn) {
        removeFromPreorderBag(removeBtn.dataset.preRemove);
        HM.utils.showToast("Removed from Pre-Order slip");
      }
    });

    document.querySelectorAll('input[name="preorderPayment"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        if (
          radio.checked &&
          radio.value === "Credit Card or Debit Card" &&
          !HM.pages.shipping.hasCardOrBankingDetails()
        ) {
          HM.state.cardSetupReturnPage = "preorderReserve";
          HM.utils.showToast("Please add your card or banking details first.");
          HM.router.setPage("cardSetup");
        }
      });
    });

    document.querySelector("#confirmPreorderBtn")?.addEventListener("click", () => {
      if (!HM.state.user) {
        HM.router.setPage("preorderReserve");
        return;
      }

      if (HM.state.preorderBag.size === 0) {
        HM.utils.showToast("Add at least one Pre-Order item first.");
        return;
      }

      if (HM.state.preorderFulfillment !== "pickup" && !HM.pages.shipping.hasCompleteShipping()) {
        HM.state.shippingReturnPage = "preorderReserve";
        HM.state.postShippingRedirect = "preorderReserve";
        HM.state.editingAddressId = "";
        HM.router.setPage("shipping");
        HM.utils.showToast("Please add your shipping address and phone number first.");
        return;
      }

      const selectedRadio = document.querySelector('input[name="preorderPayment"]:checked');
      const paymentMethod = selectedRadio ? selectedRadio.value : "E-Wallet (GCash / ShopeePay)";

      if (
        paymentMethod === "Credit Card or Debit Card" &&
        !HM.pages.shipping.hasCardOrBankingDetails()
      ) {
        HM.state.cardSetupReturnPage = "preorderReserve";
        HM.utils.showToast("Please add your card or banking details first.");
        HM.router.setPage("cardSetup");
        return;
      }

      startPreorderProcessing(paymentMethod);
    });
  }

  HM.pages.preorders = {
    getPreorderItems,
    addToPreorderBag,
    updatePreorderQty,
    removeFromPreorderBag,
    clearPreorderBag,
    syncPreorderQueueUI,
    openPreorderReserve,
    renderPreorderReserve,
    startPreorderProcessing,
    bindEvents,
  };
})();
