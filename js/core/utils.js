/**
 * General-purpose formatting, sanitization, sorting, and DOM utilities.
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});

  // Matches Figma currency display: ₱7,000.00 / ₱14,000.00
  const pesoFormatter = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const HTML_ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  let toastTimerId = null;

  function formatPeso(amount) {
    return pesoFormatter.format(amount);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char]);
  }

  function normalizeSearchText(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLocaleLowerCase();
  }

  function formatPHPhone(raw) {
    const str = String(raw || "").trimStart();
    const hasPlus = str.startsWith("+");
    const digits = str.replace(/\D/g, "");

    if (hasPlus) {
      const capped = digits.slice(0, 12);
      if (capped.length <= 2) return `+${capped}`;
      if (capped.length <= 5) return `+${capped.slice(0, 2)} ${capped.slice(2)}`;
      if (capped.length <= 8) return `+${capped.slice(0, 2)} ${capped.slice(2, 5)} ${capped.slice(5)}`;
      return `+${capped.slice(0, 2)} ${capped.slice(2, 5)} ${capped.slice(5, 8)} ${capped.slice(8)}`;
    }

    const capped = digits.slice(0, 11);
    if (capped.length <= 4) return capped;
    if (capped.length <= 7) return `${capped.slice(0, 4)} ${capped.slice(4)}`;
    return `${capped.slice(0, 4)} ${capped.slice(4, 7)} ${capped.slice(7)}`;
  }

  function isValidPHPhone(value) {
    const compact = String(value || "").replace(/[\s-]/g, "");
    return /^(09\d{9}|\+639\d{9})$/.test(compact);
  }

  function validatePHPhoneInput(input) {
    if (!input) return true;
    const val = input.value.trim();
    if (!val) {
      input.setCustomValidity("");
      return true;
    }
    if (!isValidPHPhone(val)) {
      input.setCustomValidity("Enter a valid Philippine mobile number (e.g. 0917 123 4567 or +63 917 123 4567).");
      return false;
    }
    input.setCustomValidity("");
    return true;
  }

  function looksLikePHPhoneInput(raw) {
    const trimmed = String(raw || "").trimStart();
    if (!trimmed) return false;
    if (!/^\+?[\d\s-]+$/.test(trimmed)) return false;
    const compact = trimmed.replace(/[\s-]/g, "");
    return (
      compact.startsWith("09") ||
      compact.startsWith("+63") ||
      compact === "0" ||
      compact === "+" ||
      compact === "+6"
    );
  }

  function bindPHPhoneInputs() {
    document.querySelectorAll('input[type="tel"]').forEach((input) => {
      input.setAttribute("inputmode", "tel");
      input.setAttribute("maxlength", "16");

      input.addEventListener("keydown", (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        const allowedKeys = new Set([
          "Backspace",
          "Delete",
          "ArrowLeft",
          "ArrowRight",
          "ArrowUp",
          "ArrowDown",
          "Tab",
          "Home",
          "End",
          "Enter",
        ]);
        if (allowedKeys.has(event.key)) return;
        if (/^\d$/.test(event.key)) return;
        if (event.key === "+" && input.selectionStart === 0 && !input.value.includes("+")) return;
        event.preventDefault();
      });

      input.addEventListener("input", () => {
        const formatted = formatPHPhone(input.value);
        if (input.value !== formatted) {
          input.value = formatted;
        }
        validatePHPhoneInput(input);
      });

      input.addEventListener("blur", () => {
        if (input.value) {
          input.value = formatPHPhone(input.value);
        }
        validatePHPhoneInput(input);
      });
    });

    // Auto-space PH mobile numbers in combined Email-or-Mobile auth fields (Log In, Sign Up, Reset Password)
    document
      .querySelectorAll("#loginIdentifier, #signupIdentifier, #resetIdentifier")
      .forEach((input) => {
        const formatIfPhone = () => {
          if (!looksLikePHPhoneInput(input.value)) return;
          const formatted = formatPHPhone(input.value);
          if (input.value !== formatted) {
            input.value = formatted;
          }
        };

        input.addEventListener("input", formatIfPhone);
        input.addEventListener("blur", formatIfPhone);
      });
  }

  function getCategoryTitle(gameKey) {
    if (gameKey === "all" || !HM.GAMES[gameKey]) {
      return "Singles";
    }
    return `${HM.GAMES[gameKey].name} Singles`;
  }

  function getRarityRank(rarity) {
    return HM.RARITY_META?.[rarity]?.rank || 0;
  }

  function getRarityTier(rarity) {
    return HM.RARITY_META?.[rarity]?.tier || "common";
  }

  function sortProducts(items, sortOrder) {
    const sorted = [...items];
    if (sortOrder === "high") {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortOrder === "low") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortOrder === "rarity" || sortOrder === "rarity-high") {
      sorted.sort((a, b) => getRarityRank(b.rarity) - getRarityRank(a.rarity) || b.price - a.price);
    } else if (sortOrder === "rarity-low") {
      const lowRank = (rarity) => getRarityRank(rarity) || 999;
      sorted.sort((a, b) => lowRank(a.rarity) - lowRank(b.rarity) || a.price - b.price);
    }
    return sorted;
  }

  function showToast(message) {
    const toast = document.querySelector("#toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("visible");

    clearTimeout(toastTimerId);
    toastTimerId = setTimeout(() => {
      toast.classList.remove("visible");
    }, HM.CONFIG.toastDurationMs);
  }

  function readPhotoAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ name: file.name, src: reader.result });
      reader.onerror = () => reject(reader.error || new Error(`Could not read ${file.name}`));
      reader.readAsDataURL(file);
    });
  }

  HM.utils = {
    formatPeso,
    escapeHtml,
    normalizeSearchText,
    formatPHPhone,
    isValidPHPhone,
    validatePHPhoneInput,
    bindPHPhoneInputs,
    getCategoryTitle,
    getRarityRank,
    getRarityTier,
    sortProducts,
    showToast,
    readPhotoAsDataUrl,
  };
})();
