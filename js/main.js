/* ==========================================================================
   Vijay Stone Exports — Main JavaScript
   Handles:
   1. Accessible mobile menu toggle (index.html & variety.html)
   2. Loading all 11 varieties from data/varieties.json
   3. Featured preview grid on Home + colour-family filterable grid
   4. Variety Detail view rendering on variety.html
   5. Pre-selecting variety in the Contact form
   6. Formspree enquiry submission
   7. Copyright year
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initCopyrightYear();
  initVarietyViews();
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

async function initVarietyViews() {
  const previewGrid = document.getElementById("home-preview-grid");
  const varietiesGrid = document.getElementById("varieties-grid");
  const detailContainer = document.getElementById("variety-detail-container");

  if (!previewGrid && !varietiesGrid && !detailContainer) return;

  let varieties = [];
  try {
    const response = await fetch("data/varieties.json");
    if (!response.ok) {
      throw new Error("Could not load varieties.json");
    }
    varieties = await response.json();
  } catch (error) {
    const fallbackMessage =
      '<p class="loading-note">Unable to load variety list right now. If you opened this file directly, please run a local server (for example: <code>python -m http.server 8000</code>).</p>';
    if (previewGrid) previewGrid.innerHTML = fallbackMessage;
    if (varietiesGrid) varietiesGrid.innerHTML = fallbackMessage;
    if (detailContainer) detailContainer.innerHTML = fallbackMessage;
    return;
  }

  // Home page: render 4 featured preview cards
  if (previewGrid) {
    const featured = varieties.filter((item) => item.featured).slice(0, 4);
    renderPreviewGrid(previewGrid, featured);
  }

  // Home page: render all 11 varieties + wire filter buttons
  if (varietiesGrid) {
    renderVarietiesGrid(varietiesGrid, varieties, "All");
    initFilterButtons(varietiesGrid, varieties);
    applyQueryVarietySelection();
  }

  // Detail page (variety.html): render requested variety
  if (detailContainer) {
    renderDetailPage(detailContainer, varieties);
  }
}

function createSwatchesMarkup(swatches) {
  return (swatches || [])
    .map(
      (hex) =>
        `<span class="swatch-dot" style="background-color: ${escapeAttr(hex)};" aria-hidden="true"></span>`
    )
    .join("");
}

function renderPreviewGrid(container, items) {
  container.innerHTML = items
    .map(
      (item) => `
      <article class="preview-card">
        <a href="variety.html?slug=${encodeURIComponent(item.slug)}">
          <img
            src="${escapeAttr(item.image)}"
            alt="${escapeAttr(item.imageAlt)}"
            width="800"
            height="560"
            loading="lazy"
          >
        </a>
        <div class="preview-card-body">
          <div class="swatch-row">
            <span class="swatches" aria-label="Natural colour tones">${createSwatchesMarkup(item.swatches)}</span>
            <span class="family-tag">${escapeHtml(item.colourFamily)}</span>
          </div>
          <h3>${escapeHtml(item.name)}</h3>
          <p>${escapeHtml(item.colourDescription)}</p>
          <a class="preview-card-link" href="variety.html?slug=${encodeURIComponent(item.slug)}">
            View ${escapeHtml(item.name)} details &rarr;
          </a>
        </div>
      </article>
    `
    )
    .join("");
}

function renderVarietiesGrid(container, allVarieties, activeFamily) {
  const filtered =
    activeFamily === "All"
      ? allVarieties
      : allVarieties.filter((item) => item.colourFamily === activeFamily);

  const countEl = document.getElementById("varieties-count");
  if (countEl) {
    countEl.textContent =
      activeFamily === "All"
        ? `Showing all ${filtered.length} calibrated Indian sandstone slab varieties.`
        : `Showing ${filtered.length} ${filtered.length === 1 ? "variety" : "varieties"} in ${activeFamily}.`;
  }

  container.innerHTML = filtered
    .map(
      (item) => `
      <article class="variety-card">
        <a class="variety-media" href="variety.html?slug=${encodeURIComponent(item.slug)}">
          <img
            src="${escapeAttr(item.image)}"
            alt="${escapeAttr(item.imageAlt)}"
            width="800"
            height="560"
            loading="lazy"
          >
        </a>
        <div class="variety-body">
          <div class="swatch-row">
            <span class="swatches" aria-label="Colour swatches for ${escapeAttr(item.name)}">
              ${createSwatchesMarkup(item.swatches)}
            </span>
            <span class="family-tag">${escapeHtml(item.colourFamily)}</span>
          </div>
          <h3>${escapeHtml(item.name)}</h3>
          <p class="variety-desc">${escapeHtml(item.colourDescription)}</p>
          <dl class="variety-specs">
            <div>
              <dt>Typical Uses</dt>
              <dd>${escapeHtml(item.typicalUses)}</dd>
            </div>
            <div>
              <dt>Available Finishes</dt>
              <dd>${escapeHtml(item.availableFinishes)}</dd>
            </div>
            <div>
              <dt>Technical Test Values</dt>
              <dd>${escapeHtml(item.waterAbsorption)} (water absorption / strength placeholders on detail page)</dd>
            </div>
          </dl>
          <div class="variety-actions">
            <a class="btn btn-outline" href="variety.html?slug=${encodeURIComponent(item.slug)}">
              View ${escapeHtml(item.name)} Details
            </a>
            <a
              class="btn btn-primary quote-variety-btn"
              href="#contact"
              data-variety="${escapeAttr(item.name)}"
            >
              Request Quote for ${escapeHtml(item.name)}
            </a>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  // Wire "Request Quote for [variety]" buttons to pre-select the dropdown
  container.querySelectorAll(".quote-variety-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const varietyName = btn.getAttribute("data-variety");
      selectVarietyInForm(varietyName);
    });
  });
}

function initFilterButtons(varietiesGrid, allVarieties) {
  const buttons = document.querySelectorAll(".filter-btn[data-filter]");
  if (buttons.length === 0) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const chosenFamily = button.getAttribute("data-filter") || "All";

      buttons.forEach((btn) => {
        const isSelected = btn === button;
        btn.classList.toggle("is-active", isSelected);
        btn.setAttribute("aria-pressed", String(isSelected));
      });

      renderVarietiesGrid(varietiesGrid, allVarieties, chosenFamily);
    });
  });
}

function selectVarietyInForm(varietyName) {
  const select = document.getElementById("buyer-variety");
  if (select && varietyName) {
    select.value = varietyName;
  }
}

function applyQueryVarietySelection() {
  const params = new URLSearchParams(window.location.search);
  const requestedVariety = params.get("variety");
  if (requestedVariety) {
    selectVarietyInForm(requestedVariety);
  }
}

function renderDetailPage(container, varieties) {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");
  const variety = varieties.find((item) => item.slug === slug) || varieties[0];

  if (!variety) {
    container.innerHTML = "<p>Variety not found.</p>";
    return;
  }

  document.title = `${variety.name} Calibrated Indian Sandstone Slabs | Vijay Stone Exports`;

  const breadcrumbEl = document.getElementById("breadcrumb-variety");
  if (breadcrumbEl) {
    breadcrumbEl.textContent = variety.name;
  }

  container.innerHTML = `
    <div class="detail-grid">
      <div class="detail-photo">
        <img
          src="${escapeAttr(variety.image)}"
          alt="${escapeAttr(variety.imageAlt)}"
          width="800"
          height="560"
        >
      </div>

      <div class="detail-summary">
        <div class="swatch-row">
          <span class="swatches" aria-label="Colour tones">${createSwatchesMarkup(variety.swatches)}</span>
          <span class="family-tag">${escapeHtml(variety.colourFamily)}</span>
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
            Back to All Varieties
          </a>
        </div>

        <div class="table-wrap">
          <table class="specs-table">
            <caption class="sr-only">${escapeHtml(variety.name)} calibrated Indian sandstone slab specifications</caption>
            <tbody>
              <tr>
                <th scope="row">Typical Uses</th>
                <td>${escapeHtml(variety.typicalUses)}</td>
              </tr>
              <tr>
                <th scope="row">Available Finishes</th>
                <td>${escapeHtml(variety.availableFinishes)}</td>
              </tr>
              <tr>
                <th scope="row">Slab Sizes</th>
                <td>${escapeHtml(variety.standardSizes)}</td>
              </tr>
              <tr>
                <th scope="row">Calibrated Thickness</th>
                <td>${escapeHtml(variety.calibratedThickness)}</td>
              </tr>
              <tr>
                <th scope="row">Quarry Region</th>
                <td>${escapeHtml(variety.quarryOrigin)}</td>
              </tr>
              <tr>
                <th scope="row">Water Absorption</th>
                <td>${escapeHtml(variety.waterAbsorption)}</td>
              </tr>
              <tr>
                <th scope="row">Compressive Strength</th>
                <td>${escapeHtml(variety.compressiveStrength)}</td>
              </tr>
              <tr>
                <th scope="row">Bulk Density</th>
                <td>${escapeHtml(variety.bulkDensity)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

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
    formStatus.className = "form-status";

    if (actionUrl.includes("YOUR_FORM_ID")) {
      formStatus.textContent =
        "Form setup is nearly ready: replace YOUR_FORM_ID in index.html with your Formspree form ID, or contact us directly at info@vijaystoneexports.com or WhatsApp.";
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
        headers: { Accept: "application/json" },
      });

      if (response.ok) {
        form.reset();
        formStatus.textContent =
          "Thank you. Your slab enquiry has been sent. Our export team will reply shortly.";
        formStatus.classList.add("is-success");
      } else {
        const data = await response.json().catch(() => null);
        formStatus.textContent =
          data && data.errors
            ? data.errors.map((err) => err.message).join(", ")
            : "Could not submit right now. Please email info@vijaystoneexports.com or message us on WhatsApp.";
        formStatus.classList.add("is-error");
      }
    } catch (error) {
      formStatus.textContent =
        "Network error. Please check your internet connection or email info@vijaystoneexports.com.";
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
