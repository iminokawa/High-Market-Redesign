/**
 * Shopping cart page renderer (Figma 18:24) and cart item actions.
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});
  HM.pages = HM.pages || {};

  function getCartItems() {
    return [...HM.state.cart.values()];
  }

  function getSelectedCartItems() {
    return getCartItems().filter((entry) => HM.state.selectedCartIds.has(entry.product.id));
  }

  function getCartTotal(items) {
    return items.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  }

  function removeCheckedOutItems(checkedOutEntries) {
    const targetIds = (checkedOutEntries || getSelectedCartItems()).map((entry) => entry.product.id);
    targetIds.forEach((id) => {
      HM.state.cart.delete(id);
      HM.state.selectedCartIds.delete(id);
    });
    render();
  }

  function render() {
    const { escapeHtml, formatPeso } = HM.utils;
    const items = getCartItems();

    // Keep selectedCartIds pruned to items currently in cart
    [...HM.state.selectedCartIds].forEach((id) => {
      if (!HM.state.cart.has(id)) {
        HM.state.selectedCartIds.delete(id);
      }
    });

    const selectedItems = getSelectedCartItems();
    const totalItemCount = items.reduce((total, item) => total + item.quantity, 0);
    const selectedQty = selectedItems.reduce((total, item) => total + item.quantity, 0);
    const subtotal = getCartTotal(selectedItems);

    const topCount = document.querySelector("#cartCount");
    if (topCount) {
      topCount.textContent = String(totalItemCount);
      topCount.classList.toggle("is-empty", totalItemCount === 0);
    }

    const floatingBtn = document.querySelector("#floatingCartBtn");
    if (floatingBtn) {
      floatingBtn.classList.toggle("is-cart-empty", totalItemCount === 0);
    }

    const floatingCount = document.querySelector("#floatingCartCount");
    if (floatingCount) {
      floatingCount.textContent = String(totalItemCount);
      floatingCount.classList.toggle("is-empty", totalItemCount === 0);
    }

    document.querySelector("#cartTotal").textContent = formatPeso(subtotal);
    const checkoutBtn = document.querySelector("#checkoutButton");
    if (checkoutBtn) {
      checkoutBtn.disabled = selectedItems.length === 0;
      checkoutBtn.textContent =
        selectedQty > 0
          ? `Proceed to Checkout (${selectedQty})`
          : "Select Items to Checkout";
    }
    document.querySelector("#cartFooterBar").hidden = items.length === 0;

    const cartLayout = document.querySelector("#cartLayout");
    if (cartLayout) {
      cartLayout.classList.toggle("is-empty", items.length === 0);
    }

    const selectBar = document.querySelector("#cartSelectBar");
    const selectAllCheckbox = document.querySelector("#cartSelectAll");
    const selectAllLabel = document.querySelector("#cartSelectAllLabel");
    const removeSelectedBtn = document.querySelector("#cartRemoveSelected");
    if (selectBar) {
      selectBar.hidden = items.length === 0;
    }
    if (selectAllCheckbox) {
      const allSelected = items.length > 0 && selectedItems.length === items.length;
      const someSelected = selectedItems.length > 0 && selectedItems.length < items.length;
      selectAllCheckbox.checked = allSelected;
      selectAllCheckbox.indeterminate = someSelected;
    }
    if (selectAllLabel) {
      selectAllLabel.textContent =
        items.length > 0
          ? `Select All (${selectedItems.length} of ${items.length} selected)`
          : "Select All";
    }
    if (removeSelectedBtn) {
      removeSelectedBtn.hidden = selectedItems.length === 0;
    }

    const summaryCount = document.querySelector("#cartSummaryCount");
    if (summaryCount) {
      if (selectedQty === 0) {
        summaryCount.textContent = "0 selected";
      } else if (selectedItems.length < items.length) {
        summaryCount.textContent = `${selectedQty} of ${totalItemCount} selected`;
      } else {
        summaryCount.textContent = selectedQty === 1 ? "1 item" : `${selectedQty} items`;
      }
    }

    const receiptLines = document.querySelector("#cartReceiptLines");
    if (receiptLines) {
      receiptLines.innerHTML = selectedItems.length
        ? selectedItems
            .map(
              ({ product, quantity }) => `
                <div class="receipt-mini-line">
                  <span class="receipt-mini-name">
                    <span class="receipt-mini-title" title="${escapeHtml(product.name)}">${escapeHtml(product.name)}</span>
                    <em class="receipt-mini-qty">×${quantity}</em>
                  </span>
                  <strong>${formatPeso(product.price * quantity)}</strong>
                </div>
              `
            )
            .join("")
        : '<p class="receipt-empty-hint">Select at least one product to include in Checkout.</p>';
    }

    document.querySelector("#cartItems").innerHTML = items.length
      ? items
          .map(({ product, quantity }) => {
            const isSelected = HM.state.selectedCartIds.has(product.id);
            return `
              <article class="cart-page-item ${isSelected ? "is-selected" : "is-unselected"}">
                <label class="cart-item-check" aria-label="Select ${escapeHtml(product.name)} for checkout">
                  <input
                    type="checkbox"
                    data-cart-select="${escapeHtml(product.id)}"
                    ${isSelected ? "checked" : ""}
                  />
                </label>

                <div class="cart-page-thumb">
                  ${HM.productCard.createThumbnailMarkup(product)}
                </div>

                <div class="cart-page-copy">
                  <strong
                    class="cart-item-title"
                    data-open-product="${escapeHtml(product.id)}"
                    role="button"
                    tabindex="0"
                  >
                    ${escapeHtml(product.name)}
                  </strong>
                  <span class="cart-item-unit">${formatPeso(product.price)} each</span>
                </div>

                <div class="cart-qty-inline">
                  <div class="qty-stepper qty-stepper--compact" aria-label="Quantity for ${escapeHtml(product.name)}">
                    <button
                      type="button"
                      data-cart-decrease="${escapeHtml(product.id)}"
                      aria-label="Decrease quantity of ${escapeHtml(product.name)}"
                    >
                      <img src="assets/figma/remove-circle.svg" alt="" />
                    </button>
                    <span class="qty-value">${quantity}</span>
                    <button
                      type="button"
                      data-cart-increase="${escapeHtml(product.id)}"
                      aria-label="Increase quantity of ${escapeHtml(product.name)}"
                    >
                      <img src="assets/figma/add-circle.svg" alt="" />
                    </button>
                  </div>
                </div>

                <div class="cart-item-end">
                  <span class="cart-page-price">${formatPeso(product.price * quantity)}</span>
                  <button
                    type="button"
                    data-remove="${escapeHtml(product.id)}"
                    class="cart-remove-link"
                    aria-label="Remove ${escapeHtml(product.name)} from cart"
                  >
                    Remove
                  </button>
                </div>
              </article>
            `;
          })
          .join("")
      : `
        <div class="cart-page-empty">
          <img class="empty-state-icon" src="assets/figma/remove-shopping-cart.svg" alt="" />
          <h2>Your cart is empty</h2>
          <p>Browse Products, Singles, Packs &amp; Boxes, or Pre-Orders to add items to your cart.</p>
          <button type="button" class="primary-button" data-page="products">Browse Products</button>
        </div>
      `;
  }

  function addToCart(product, quantity = 1, { selectOnly = false } = {}) {
    const existing = HM.state.cart.get(product.id);
    const nextQuantity = (existing?.quantity || 0) + quantity;
    HM.state.cart.set(product.id, { product, quantity: nextQuantity });
    if (selectOnly) {
      HM.state.selectedCartIds.clear();
    }
    HM.state.selectedCartIds.add(product.id);
    render();

    const topCartBtn = document.querySelector("#cartButton");
    if (topCartBtn) {
      topCartBtn.classList.remove("bump");
      void topCartBtn.offsetWidth;
      topCartBtn.classList.add("bump");
    }

    const floatingBtn = document.querySelector("#floatingCartBtn");
    if (floatingBtn && !floatingBtn.hidden) {
      floatingBtn.classList.remove("bump");
      void floatingBtn.offsetWidth;
      floatingBtn.classList.add("bump");
    }

    HM.utils.showToast(`Added to cart (${nextQuantity})`);
  }

  function updateQuantity(productId, delta) {
    const entry = HM.state.cart.get(productId);
    if (!entry) return;

    const nextQuantity = entry.quantity + delta;
    if (nextQuantity > 0) {
      HM.state.cart.set(productId, { ...entry, quantity: nextQuantity });
    } else {
      HM.state.cart.delete(productId);
      HM.state.selectedCartIds.delete(productId);
    }

    render();
  }

  function bindEvents() {
    document.querySelector("#cartSelectAll")?.addEventListener("change", (event) => {
      if (event.target.checked) {
        HM.state.cart.forEach((_entry, id) => HM.state.selectedCartIds.add(id));
      } else {
        HM.state.selectedCartIds.clear();
      }
      render();
    });

    document.querySelector("#cartRemoveSelected")?.addEventListener("click", () => {
      const selected = getSelectedCartItems();
      if (selected.length === 0) return;
      removeCheckedOutItems(selected);
      HM.utils.showToast(
        selected.length === 1 ? "Removed 1 item from cart" : `Removed ${selected.length} items from cart`
      );
    });

    document.querySelector("#cartItems").addEventListener("change", (event) => {
      const checkbox = event.target.closest("[data-cart-select]");
      if (!checkbox) return;
      const productId = checkbox.dataset.cartSelect;
      if (checkbox.checked) {
        HM.state.selectedCartIds.add(productId);
      } else {
        HM.state.selectedCartIds.delete(productId);
      }
      render();
    });

    document.querySelector("#cartItems").addEventListener("click", (event) => {
      const removeButton = event.target.closest("[data-remove]");
      if (removeButton) {
        const id = removeButton.dataset.remove;
        HM.state.cart.delete(id);
        HM.state.selectedCartIds.delete(id);
        render();
        HM.utils.showToast("Removed from cart");
        return;
      }

      const increaseButton = event.target.closest("[data-cart-increase]");
      if (increaseButton) {
        updateQuantity(increaseButton.dataset.cartIncrease, 1);
        return;
      }

      const decreaseButton = event.target.closest("[data-cart-decrease]");
      if (decreaseButton) {
        updateQuantity(decreaseButton.dataset.cartDecrease, -1);
      }
    });

    document.querySelector("#checkoutButton").addEventListener("click", () => {
      if (HM.state.cart.size === 0) {
        HM.utils.showToast("Your cart is empty.");
        return;
      }

      const selected = getSelectedCartItems();
      if (selected.length === 0) {
        HM.utils.showToast("Select at least one product to checkout.");
        return;
      }

      if (!HM.addresses.hasCompleteShipping()) {
        HM.state.postShippingRedirect = "checkout";
        HM.state.shippingReturnPage = "cart";
        HM.state.editingAddressId = "";
        HM.router.setPage("shipping");
        return;
      }

      HM.state.shippingReturnPage = "checkout";
      HM.router.setPage("checkout");
    });
  }

  HM.pages.cart = {
    getCartItems,
    getSelectedCartItems,
    getCartTotal,
    removeCheckedOutItems,
    render,
    addToCart,
    bindEvents,
  };
})();
