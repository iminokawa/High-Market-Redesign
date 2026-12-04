/**
 * Reusable Digital Store Pickup Ticket & Pre-Order Reservation Pass component:
 * deterministic SVG barcode generator, ticket card markup, and copy/print actions.
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});

  function buildBarcodeSvg(code) {
    const clean = String(code || "HM-CUBAO-0000");
    const bars = [];
    let x = 4;
    for (let i = 0; i < clean.length; i += 1) {
      const n = clean.charCodeAt(i);
      const widths = [(n % 3) + 1, ((n >> 2) % 2) + 1, ((n >> 4) % 3) + 1];
      widths.forEach((w, idx) => {
        const px = w * 2;
        if (idx % 2 === 0) {
          bars.push(
            `<rect x="${x}" y="0" width="${px}" height="42" rx="0.8" fill="currentColor" />`
          );
        }
        x += px + 2;
      });
    }
    return `<svg class="pickup-barcode-svg" viewBox="0 0 ${x + 4} 42" preserveAspectRatio="none" aria-hidden="true">${bars.join("")}</svg>`;
  }

  function buildMarkup(ticket) {
    const { escapeHtml, formatPeso } = HM.utils;
    if (!ticket) return "";

    const isPreorder = Boolean(ticket.isPreorder);
    const headerLabel = isPreorder
      ? "HIGH MARKET · PRE-ORDER RESERVATION PASS"
      : "HIGH MARKET · STORE PICKUP TICKET";
    const branchPill = isPreorder ? "PRE-ORDER" : "CUBAO";
    const kickerText = isPreorder
      ? ticket.fulfillment === "pickup"
        ? "Present this reservation pass at High Market Cubao on release day"
        : "Your pre-order allocation is locked — we'll ship & notify you on release"
      : "Present this ticket at the Cubao counter";

    const extraRows = isPreorder
      ? `
        <div class="pickup-ticket-row">
          <span>Est. Release Date</span>
          <strong>${escapeHtml(ticket.releaseDate || "TBA")}</strong>
        </div>
        <div class="pickup-ticket-row">
          <span>Paid / Reserved Today</span>
          <strong>${formatPeso(ticket.dueToday ?? ticket.total)} (${escapeHtml(ticket.planLabel || "Full Payment")})</strong>
        </div>
        <div class="pickup-ticket-row">
          <span>Balance on Release</span>
          <strong>${formatPeso(ticket.balanceDue ?? 0)}</strong>
        </div>
      `
      : "";

    return `
      <div class="pickup-ticket ${isPreorder ? "pickup-ticket--preorder" : ""}">
        <div class="pickup-ticket-banner">
          <div class="pickup-ticket-brand">
            <img src="assets/high-market-logo.svg" alt="" />
            <span>${headerLabel}</span>
          </div>
          <span class="pickup-ticket-branch-pill">${branchPill}</span>
        </div>

        <div class="pickup-ticket-hero">
          <span class="pickup-ticket-kicker">${escapeHtml(kickerText)}</span>
          <strong class="pickup-ticket-code">${escapeHtml(ticket.code)}</strong>
          <span class="pickup-ticket-order-ref">Order ${escapeHtml(ticket.orderNumber)} · ${escapeHtml(ticket.date)}</span>
        </div>

        <div class="pickup-ticket-divider" aria-hidden="true"></div>

        <div class="pickup-ticket-details">
          ${extraRows}
          <div class="pickup-ticket-row">
            <span>${isPreorder && ticket.fulfillment !== "pickup" ? "Fulfillment" : "Store Branch"}</span>
            <strong>${escapeHtml(ticket.branch)}</strong>
          </div>
          <div class="pickup-ticket-row">
            <span>${isPreorder && ticket.fulfillment !== "pickup" ? "Delivery Address" : "Location"}</span>
            <strong>${escapeHtml(ticket.address)}</strong>
          </div>
          ${
            ticket.hours
              ? `
                <div class="pickup-ticket-row">
                  <span>Store Hours</span>
                  <strong>${escapeHtml(ticket.hours)}</strong>
                </div>
              `
              : ""
          }
          <div class="pickup-ticket-row">
            <span>${isPreorder ? "Reserved For" : "Claimant"}</span>
            <strong>${escapeHtml(ticket.customerName || "High Market Customer")}${ticket.customerPhone ? ` · ${escapeHtml(ticket.customerPhone)}` : ""}</strong>
          </div>
          <div class="pickup-ticket-row">
            <span>Payment</span>
            <strong>${escapeHtml(ticket.paymentMethod)} · ${formatPeso(ticket.total)}</strong>
          </div>
          <div class="pickup-ticket-row">
            <span>Items (${ticket.itemCount})</span>
            <strong>${escapeHtml(ticket.itemsSummary)}</strong>
          </div>
        </div>

        <div class="pickup-ticket-barcode">
          ${buildBarcodeSvg(ticket.code)}
          <span class="pickup-barcode-caption">${escapeHtml(ticket.code)}</span>
        </div>

        <div class="pickup-ticket-actions">
          <button type="button" class="secondary-button small-pill-btn" data-copy-ticket="${escapeHtml(ticket.code)}">
            Copy ${isPreorder ? "Pass" : "Ticket"} Code
          </button>
          <button type="button" class="secondary-button small-pill-btn" data-print-ticket="true">
            Print ${isPreorder ? "Pass" : "Ticket"}
          </button>
        </div>
      </div>
    `;
  }

  function bindEvents() {
    document.addEventListener("click", (event) => {
      const copyBtn = event.target.closest("[data-copy-ticket]");
      if (copyBtn) {
        const code = copyBtn.dataset.copyTicket;
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(code).then(
            () => HM.utils.showToast(`Copied ticket ${code}`),
            () => HM.utils.showToast(`Ticket code: ${code}`)
          );
        } else {
          HM.utils.showToast(`Ticket code: ${code}`);
        }
        return;
      }

      const printBtn = event.target.closest("[data-print-ticket]");
      if (printBtn) {
        const ticketEl = printBtn.closest(".pickup-ticket");
        document.querySelectorAll(".pickup-ticket.is-printing").forEach((el) => {
          el.classList.remove("is-printing");
        });
        if (ticketEl) {
          ticketEl.classList.add("is-printing");
          document.body.classList.add("is-printing-ticket");
        }
        const cleanup = () => {
          document.body.classList.remove("is-printing-ticket");
          if (ticketEl) ticketEl.classList.remove("is-printing");
        };
        window.addEventListener("afterprint", cleanup, { once: true });
        window.print();
        setTimeout(cleanup, 1200);
      }
    });
  }

  HM.pickupTicket = {
    buildBarcodeSvg,
    buildMarkup,
    bindEvents,
  };
})();
