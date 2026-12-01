/* ==========================================================================
   Vijay Stone Exports — Main JavaScript
   Handles:
   1. Accessible mobile navigation toggle
   2. Applying SITE_CONFIG (contact links, optional rows, Formspree endpoint)
   3. Missing-image fallback ("Photo coming soon")
   4. Hiding Gallery until at least 4 gallery images exist in assets/images/
   5. Rendering FAQ section from SITE_CONFIG (hidden when answers are empty)
   6. Rendering variety detail page (variety.html) from data/varieties.json
   7. Pre-selecting variety in the Contact form & Formspree submission
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initCopyrightYear();
  applySiteConfig();
  initPhotoFallbacks();
  initGalleryVisibility();
  initFaqSection();
  initQuoteButtons();
  initVarietyDetailPage();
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

  // Update all phone links
  if (contact.phoneDisplay && contact.phoneHref) {
    document.querySelectorAll("[data-config-phone]").forEach((el) => {
      el.textContent = contact.phoneDisplay;
      el.setAttribute("href", contact.phoneHref);
    });
  }

  // Update all email links
  if (contact.email) {
    document.querySelectorAll("[data-config-email]").forEach((el) => {
      el.textContent = contact.email;
      el.setAttribute("href", `mailto:${contact.email}`);
    });
  }

  // Update all WhatsApp links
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

  // Apply Formspree endpoint if set in config
  const form = document.getElementById("enquiry-form");
  if (form && config.formspreeEndpoint) {
    form.setAttribute("action", config.formspreeEndpoint);
  }
}

function bindImageFallback(img) {
  const frame = img.closest(".photo-frame");
  if (!frame) return;

  const markMissing = () => frame.classList.add("is-missing");
  const markLoaded = () => frame.classList.remove("is-missing");

  if (img.complete) {
    if (img.naturalWidth === 0) {
      markMissing();
    } else {
      markLoaded();
    }
  } else {
    img.addEventListener("error", markMissing, { once: true });
    img.addEventListener("load", markLoaded, { once: true });
  }
}

function initPhotoFallbacks() {
  document.querySelectorAll(".photo-frame img").forEach(bindImageFallback);

  window.addEventListener("load", () => {
    document.querySelectorAll(".photo-frame img").forEach((img) => {
      if (img.naturalWidth === 0) {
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

    const showGallery = loadedCount >= 4;
    gallerySection.hidden = !showGallery;
    document.querySelectorAll("[data-gallery-nav]").forEach((navItem) => {
      navItem.hidden = !showGallery;
    });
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
    document.querySelectorAll("[data-faq-nav]").forEach((navItem) => {
      navItem.hidden = true;
    });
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
  document.querySelectorAll("[data-faq-nav]").forEach((navItem) => {
    navItem.hidden = false;
  });
}

function selectVarietyInForm(varietyName) {
  const select = document.getElementById("buyer-variety");
  if (select && varietyName) {
    select.value = varietyName;
  }
}

function initQuoteButtons() {
  document.querySelectorAll(".quote-variety-btn[data-variety]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectVarietyInForm(btn.getAttribute("data-variety"));
    });
  });

  const params = new URLSearchParams(window.location.search);
  const requestedVariety = params.get("variety");
  if (requestedVariety) {
    selectVarietyInForm(requestedVariety);
  }
}

async function initVarietyDetailPage() {
  const detailContainer = document.getElementById("variety-detail-container");
  if (!detailContainer) return;

  let varieties = [];
  try {
    const response = await fetch("data/varieties.json");
    if (!response.ok) throw new Error("Failed to load varieties.json");
    varieties = await response.json();
  } catch (error) {
    detailContainer.innerHTML =
      '<p class="loading-note">Unable to load variety details right now. Please open via a local or live web server, or return to <a href="index.html#varieties">Sandstone Varieties</a>.</p>';
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");
  const variety = varieties.find((item) => item.slug === slug) || varieties[0];

  if (!variety) {
    detailContainer.innerHTML = "<p>Variety not found.</p>";
    return;
  }

  document.title = `${variety.name} Calibrated Indian Sandstone Slabs | Vijay Stone Exports`;

  const breadcrumbEl = document.getElementById("breadcrumb-variety");
  if (breadcrumbEl) {
    breadcrumbEl.textContent = variety.name;
  }

  const swatchesMarkup = (variety.swatches || [])
    .map(
      (hex) =>
        `<span class="swatch-dot" style="background-color: ${escapeAttr(hex)};" aria-hidden="true"></span>`
    )
    .join("");

  // Include only rows with non-empty values so no placeholder text appears
  const specRows = [
    ["Typical Uses", variety.typicalUses],
    ["Available Finishes", variety.availableFinishes],
    ["Slab Sizes", variety.standardSizes],
    ["Calibrated Thickness", variety.calibratedThickness],
    ["Quarry Region", variety.quarryOrigin],
    ["Water Absorption", variety.waterAbsorption],
    ["Compressive Strength", variety.compressiveStrength],
    ["Bulk Density", variety.bulkDensity]
  ]
    .filter(([, val]) => typeof val === "string" && val.trim() !== "")
    .map(
      ([label, val]) => `
        <tr>
          <th scope="row">${escapeHtml(label)}</th>
          <td>${escapeHtml(val)}</td>
        </tr>
      `
    )
    .join("");

  detailContainer.innerHTML = `
    <div class="detail-grid">
      <div class="detail-photos">
        <figure class="detail-photo-card">
          <div class="photo-frame">
            <img
              src="${escapeAttr(variety.surfaceImage)}"
              alt="${escapeAttr(variety.imageAlt)}"
              width="800"
              height="560"
            >
            <div class="photo-fallback" aria-hidden="true">
              <span class="photo-fallback-text">Photo coming soon</span>
            </div>
          </div>
          <figcaption>${escapeHtml(variety.name)} — Slab surface</figcaption>
        </figure>

        <figure class="detail-photo-card">
          <div class="photo-frame">
            <img
              src="${escapeAttr(variety.stackImage)}"
              alt="${escapeAttr(variety.stackAlt)}"
              width="800"
              height="560"
            >
            <div class="photo-fallback" aria-hidden="true">
              <span class="photo-fallback-text">Photo coming soon</span>
            </div>
          </div>
          <figcaption>${escapeHtml(variety.name)} — Calibrated slab stack</figcaption>
        </figure>
      </div>

      <div class="detail-summary">
        <div class="swatch-row">
          <span class="swatches" aria-label="Colour tones">${swatchesMarkup}</span>
        </div>
        <h1>${escapeHtml(variety.name)} Sandstone Slabs</h1>
        <p>${escapeHtml(variety.colourDescription)}</p>

        <div class="detail-actions">
          <a
            class="btn btn-primary"
            href="index.html?variety=${encodeURIComponent(variety.name)}#contact"
          >
            Request Quote for ${escapeHtml(variety.name)}
          </a>
          <a class="btn btn-secondary" href="index.html#varieties">
            Back to All 4 Varieties
          </a>
        </div>

        <div class="table-wrap">
          <table class="specs-table">
            <caption class="sr-only">${escapeHtml(variety.name)} calibrated Indian sandstone slab specifications</caption>
            <tbody>${specRows}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  detailContainer.querySelectorAll(".photo-frame img").forEach(bindImageFallback);

  const pillsContainer = document.getElementById("other-varieties-links");
  if (pillsContainer) {
    pillsContainer.innerHTML = varieties
      .map(
        (item) => `
        <a
          class="variety-pill ${item.slug === variety.slug ? "is-current" : ""}"
          href="variety.html?slug=${encodeURIComponent(item.slug)}"
          ${item.slug === variety.slug ? 'aria-current="page"' : ""}
        >
          <span class="swatch-dot" style="background-color: ${escapeAttr(item.swatches[0])};" aria-hidden="true"></span>
          <span>${escapeHtml(item.name)}</span>
        </a>
      `
      )
      .join("");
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
          "Thank you! Your enquiry has been sent. Our export team will reply shortly.";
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
      submitBtn.textContent = "Send Enquiry";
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

function escapeAttr(value) {
  return escapeHtml(value);
}
