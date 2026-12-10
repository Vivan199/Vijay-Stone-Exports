/* ==========================================================================
   Vijay Stone Exports — Multi-Page JavaScript
   Handles:
   1. Accessible mobile menu toggle
   2. Applying SITE_CONFIG (phone, WhatsApp, email, optional rows, map link, Formspree)
   3. Missing-image fallback ("Photo coming soon")
   4. Hiding Gallery until at least 4 gallery images exist
   5. Showing "Download Product Catalogue (PDF)" only if /assets/catalogue.pdf exists
   6. Rendering FAQ section from SITE_CONFIG on Contact Us (hidden if empty)
   7. Pre-selecting product in Contact form from ?product= query parameter
   8. Formspree enquiry submission
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initCopyrightYear();
  applySiteConfig();
  initPhotoFallbacks();
  initGalleryVisibility();
  initCatalogueButton();
  initFaqSection();
  applyQueryProductSelection();
  initEnquiryForm();
});

function initMobileNav() {
  const navToggle = document.querySelector(".nav-toggle");
  const primaryMenu = document.getElementById("primary-menu");
  if (!navToggle || !primaryMenu) return;

  const closeMenu = () => {
    primaryMenu.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation menu");
  };

  navToggle.addEventListener("click", () => {
    const isOpen = primaryMenu.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  });

  primaryMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && primaryMenu.classList.contains("is-open")) {
      closeMenu();
      navToggle.focus();
    }
  });
}

function initCopyrightYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

function getConfigValue(path) {
  const config = window.SITE_CONFIG || {};
  return path.split(".").reduce((obj, key) => (obj && obj[key] !== undefined ? obj[key] : ""), config);
}

function applySiteConfig() {
  const config = window.SITE_CONFIG;
  if (!config) return;

  const contact = config.contact || {};

  if (contact.phoneDisplay && contact.phoneHref) {
    document.querySelectorAll("[data-config-phone]").forEach((el) => {
      el.textContent = contact.phoneDisplay;
      el.setAttribute("href", contact.phoneHref);
    });
  }

  if (contact.email) {
    document.querySelectorAll("[data-config-email]").forEach((el) => {
      el.textContent = contact.email;
      el.setAttribute("href", `mailto:${contact.email}`);
    });
  }

  if (contact.whatsappNumber) {
    const message = encodeURIComponent(
      contact.whatsappMessage ||
        "Hello Vijay Stone Exports, I would like a quote for calibrated Indian sandstone slabs."
    );
    const waUrl = `https://wa.me/${contact.whatsappNumber}?text=${message}`;
    document.querySelectorAll("[data-config-whatsapp]").forEach((el) => {
      el.setAttribute("href", waUrl);
    });
  }

  // Update plain value nodes (e.g., location)
  document.querySelectorAll("[data-config-value]").forEach((el) => {
    const row = el.closest("[data-config-row]");
    if (row) return;
    const key = el.getAttribute("data-config-value");
    const val = key ? getConfigValue(key) : "";
    if (typeof val === "string" && val.trim() !== "") {
      el.textContent = val.trim();
    }
  });

  // Show or hide optional rows based on whether their value is non-empty
  document.querySelectorAll("[data-config-row]").forEach((row) => {
    const key = row.getAttribute("data-config-row");
    const rawValue = key ? getConfigValue(key) : "";
    const cleanValue = typeof rawValue === "string" ? rawValue.trim() : "";
    const target = row.querySelector("[data-config-value]");

    if (cleanValue) {
      if (target) target.textContent = cleanValue;
      row.hidden = false;
    } else {
      row.hidden = true;
    }
  });

  // Map link: show ONLY if an address is provided
  const mapRow = document.querySelector("[data-config-map-row]");
  const mapLink = document.querySelector("[data-config-map-link]");
  if (mapRow && mapLink) {
    const address = typeof contact.address === "string" ? contact.address.trim() : "";
    const customMapUrl = typeof contact.mapUrl === "string" ? contact.mapUrl.trim() : "";

    if (address) {
      mapLink.setAttribute(
        "href",
        customMapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
      );
      mapRow.hidden = false;
    } else {
      mapRow.hidden = true;
    }
  }

  // Formspree endpoint
  const form = document.getElementById("enquiry-form");
  if (form && config.formspreeEndpoint) {
    form.setAttribute("action", config.formspreeEndpoint);
  }
}

function initPhotoFallbacks() {
  document.querySelectorAll(".photo-frame img").forEach((img) => {
    const hideContainer = img.closest("[data-hide-when-missing]");
    if (hideContainer) {
      const hideIfMissing = () => {
        hideContainer.hidden = true;
      };
      const showIfLoaded = () => {
        hideContainer.hidden = false;
      };

      if (img.complete) {
        if (img.naturalWidth === 0) hideIfMissing();
        else showIfLoaded();
      } else {
        img.addEventListener("error", hideIfMissing, { once: true });
        img.addEventListener("load", showIfLoaded, { once: true });
      }
      return;
    }

    const frame = img.closest(".photo-frame");
    if (!frame) return;

    const markMissing = () => frame.classList.add("is-missing");
    const markLoaded = () => frame.classList.remove("is-missing");

    if (img.complete) {
      if (img.naturalWidth === 0) markMissing();
      else markLoaded();
    } else {
      img.addEventListener("error", markMissing, { once: true });
      img.addEventListener("load", markLoaded, { once: true });
    }
  });

  window.addEventListener("load", () => {
    document.querySelectorAll(".photo-frame img").forEach((img) => {
      if (img.naturalWidth === 0) {
        const hideContainer = img.closest("[data-hide-when-missing]");
        if (hideContainer) {
          hideContainer.hidden = true;
          return;
        }
        const frame = img.closest(".photo-frame");
        if (frame) frame.classList.add("is-missing");
      }
    });
  });
}

function initGalleryVisibility() {
  const gallerySection = document.querySelector("[data-gallery-section]");
  if (!gallerySection) return;

  const items = Array.from(gallerySection.querySelectorAll("[data-gallery-item]"));
  if (items.length === 0) return;

  let settled = 0;
  let loadedCount = 0;

  const evaluateGallery = () => {
    if (settled < items.length) return;
    gallerySection.hidden = loadedCount < 4;
  };

  items.forEach((card) => {
    const img = card.querySelector("img");
    if (!img) {
      card.hidden = true;
      settled += 1;
      evaluateGallery();
      return;
    }

    const handleResult = (ok) => {
      settled += 1;
      if (ok) {
        loadedCount += 1;
        card.hidden = false;
      } else {
        card.hidden = true;
      }
      evaluateGallery();
    };

    if (img.complete) {
      handleResult(img.naturalWidth > 0);
    } else {
      img.addEventListener("load", () => handleResult(true), { once: true });
      img.addEventListener("error", () => handleResult(false), { once: true });
    }
  });
}

async function initCatalogueButton() {
  const buttons = document.querySelectorAll("[data-catalogue-btn]");
  if (buttons.length === 0) return;

  const root = document.body.getAttribute("data-root") || "";
  const pdfUrl = `${root}assets/catalogue.pdf`;

  try {
    const response = await fetch(pdfUrl, { method: "HEAD" });
    const contentType = (response.headers.get("content-type") || "").toLowerCase();
    const isPdf = response.ok && (contentType.includes("pdf") || !contentType.includes("html"));

    buttons.forEach((btn) => {
      btn.hidden = !isPdf;
    });
  } catch (error) {
    buttons.forEach((btn) => {
      btn.hidden = true;
    });
  }
}

function initFaqSection() {
  const faqSection = document.getElementById("faq");
  const faqList = document.getElementById("faq-list");
  if (!faqSection || !faqList) return;

  const faqs = (window.SITE_CONFIG && window.SITE_CONFIG.faqs) || [];
  const validFaqs = faqs.filter(
    (item) =>
      item &&
      typeof item.question === "string" &&
      item.question.trim() !== "" &&
      typeof item.answer === "string" &&
      item.answer.trim() !== ""
  );

  if (validFaqs.length === 0) {
    faqSection.hidden = true;
    return;
  }

  faqList.innerHTML = validFaqs
    .map(
      (item) => `
      <details class="faq-item">
        <summary class="faq-question">${escapeHtml(item.question)}</summary>
        <div class="faq-answer">
          <p>${escapeHtml(item.answer)}</p>
        </div>
      </details>
    `
    )
    .join("");

  faqSection.hidden = false;
}

function applyQueryProductSelection() {
  const select = document.getElementById("buyer-product");
  if (!select) return;

  const params = new URLSearchParams(window.location.search);
  const requestedProduct = params.get("product");
  if (requestedProduct) {
    select.value = requestedProduct;
  }
}

function initEnquiryForm() {
  const form = document.getElementById("enquiry-form");
  const formStatus = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");

  if (!form || !formStatus || !submitBtn) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const actionUrl = form.getAttribute("action") || "";
    const email = getConfigValue("contact.email") || "info@vijaystoneexports.com";
    formStatus.className = "form-status";

    if (!actionUrl || actionUrl.includes("YOUR_FORM_ID")) {
      formStatus.textContent = `Formspree endpoint is not set yet. Paste your Formspree URL in js/site-config.js (formspreeEndpoint), or contact us at ${email}.`;
      formStatus.classList.add("is-error");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";
    formStatus.textContent = "Sending your enquiry...";

    try {
      const response = await fetch(actionUrl, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      });

      if (response.ok) {
        form.reset();
        formStatus.textContent =
          "Thank you! Your quote request has been sent. Vijay Stone Exports will reply shortly.";
        formStatus.classList.add("is-success");
      } else {
        const data = await response.json().catch(() => null);
        formStatus.textContent =
          data && data.errors
            ? data.errors.map((err) => err.message).join(", ")
            : `Could not submit right now. Please email ${email} or message us on WhatsApp.`;
        formStatus.classList.add("is-error");
      }
    } catch (error) {
      formStatus.textContent = `Network error. Please check your connection or email ${email}.`;
      formStatus.classList.add("is-error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Request a Quote";
    }
  });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
