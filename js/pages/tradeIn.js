/**
 * Sell Your Cards (Trade-In) page:
 * manages card submission form, local photo previews, trade-in list, and mailto export.
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});
  HM.pages = HM.pages || {};

  function buildMailtoHref(entries) {
    const summary = entries
      .map((entry, index) => {
        const photoNames = entry.photos.map((photo) => photo.name).join(", ") || "none";
        return `${index + 1}. ${entry.name} | ${entry.game} | ${entry.condition} | ${entry.finish} | Photos: ${photoNames}`;
      })
      .join("\n");

    const body = [
      "Hello High Market,",
      "",
      "I would like to submit these cards for trade-in:",
      "",
      summary,
      "",
      "Photos are not attached automatically. I will attach them to this email.",
      "",
      "Thank you.",
    ].join("\n");

    const subject = encodeURIComponent("High Market card trade-in");
    return `mailto:${HM.CONFIG.storeEmail}?subject=${subject}&body=${encodeURIComponent(body)}`;
  }

  function render() {
    const { escapeHtml } = HM.utils;
    const entries = HM.state.tradeEntries;
    const list = document.querySelector("#tradeList");
    const submitLink = document.querySelector("#submitTradeList");

    document.querySelector("#tradeCount").textContent =
      `${entries.length} ${entries.length === 1 ? "card" : "cards"}`;

    if (entries.length === 0) {
      list.innerHTML = '<p class="list-empty">Your list is empty. Add a card to get started.</p>';
      submitLink.classList.add("disabled");
      submitLink.setAttribute("aria-disabled", "true");
      submitLink.removeAttribute("href");
      return;
    }

    list.innerHTML = entries
      .map((entry) => {
        const photosMarkup = entry.photos.length
          ? entry.photos
              .map((photo) => `<img src="${photo.src}" alt="Photo of ${escapeHtml(entry.name)}" />`)
              .join("")
          : '<span class="no-photo">No photo</span>';

        const fileNamesMarkup = entry.photos.length
          ? `<small>${entry.photos.map((photo) => escapeHtml(photo.name)).join(", ")}</small>`
          : "";

        return `
          <article class="trade-entry">
            <div class="trade-photos">${photosMarkup}</div>
            <div class="trade-entry-copy">
              <strong>${escapeHtml(entry.name)}</strong>
              <span>${escapeHtml(entry.game)} · ${escapeHtml(entry.condition)} · ${escapeHtml(entry.finish)}</span>
              ${fileNamesMarkup}
            </div>
            <button
              class="remove-button"
              data-trade-remove="${entry.id}"
              aria-label="Remove ${escapeHtml(entry.name)} from list"
            >
              ×
            </button>
          </article>
        `;
      })
      .join("");

    submitLink.href = buildMailtoHref(entries);
    submitLink.classList.remove("disabled");
    submitLink.setAttribute("aria-disabled", "false");
  }

  function bindEvents() {
    document.querySelector("#tradeForm").addEventListener("submit", async (event) => {
      event.preventDefault();

      const form = event.currentTarget;
      const submitNote = document.querySelector("#tradeSubmitNote");
      const files = [...document.querySelector("#tradePhotos").files];

      try {
        const photos = await Promise.all(files.map(HM.utils.readPhotoAsDataUrl));
        HM.state.tradeEntries.push({
          id: Date.now() + Math.random(),
          name: document.querySelector("#tradeName").value.trim(),
          game: document.querySelector("#tradeGame").value,
          condition: document.querySelector("#tradeCondition").value,
          finish: document.querySelector("#tradeFinish").value,
          photos,
        });

        form.reset();
        render();
        submitNote.textContent = "Card added. Review the list, then submit it by email.";
      } catch (error) {
        submitNote.textContent = `Unable to add photos: ${error.message}`;
      }
    });

    document.querySelector("#tradeList").addEventListener("click", (event) => {
      const button = event.target.closest("[data-trade-remove]");
      if (!button) return;

      HM.state.tradeEntries = HM.state.tradeEntries.filter(
        (entry) => String(entry.id) !== button.dataset.tradeRemove
      );
      render();
    });

    document.querySelector("#submitTradeList").addEventListener("click", (event) => {
      if (event.currentTarget.getAttribute("aria-disabled") === "true") {
        event.preventDefault();
      }
    });
  }

  HM.pages.tradeIn = {
    render,
    bindEvents,
  };
})();
