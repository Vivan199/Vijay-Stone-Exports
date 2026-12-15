/* ==========================================================================
   Vijay Stone Exports — Multi-Page JavaScript
   Handles:
   1. Accessible mobile menu toggle & sticky header scroll shadow
   2. Applying SITE_CONFIG (phone, WhatsApp, email, address, MOQ, map, Formspree)
   3. Home Hero Slider (autoplay from config, crossfade, arrows, dots, pause/play, swipe, keys)
   4. Hiding missing non-hero image slots cleanly (no broken icons or placeholder text)
   5. Showing "Download Product Catalogue (PDF)" only if /assets/catalogue.pdf exists
   6. Subtle fade-in on scroll
   7. Pre-selecting product from ?product= query parameter & Formspree submission
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initHeaderScroll();
  initCopyrightYear();
  applySiteConfig();
  initHeroSlider();
  initMissingImageHiding();
  initCatalogueButton();
  initScrollReveal();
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

function initHeaderScroll() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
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

  // Plain config values (e.g., address, location, minimumOrder)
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

  // Contact page embedded Google Map (hidden if address is empty)
  const mapWrap = document.querySelector("[data-config-map-wrap]");
  const mapIframe = document.querySelector("[data-config-map-iframe]");
  if (mapWrap && mapIframe) {
    const address = typeof contact.address === "string" ? contact.address.trim() : "";
    if (address) {
      mapIframe.setAttribute(
        "src",
        `https://maps.google.com/maps?q=${encodeURIComponent(address)}&output=embed`
      );
      mapWrap.hidden = false;
    } else {
      mapWrap.hidden = true;
    }
  }

  // Formspree endpoint
  const form = document.getElementById("enquiry-form");
  if (form && config.formspreeEndpoint) {
    form.setAttribute("action", config.formspreeEndpoint);
  }
}

function initHeroSlider() {
  const slider = document.querySelector("[data-hero-slider]");
  if (!slider) return;

  const slides = Array.from(slider.querySelectorAll(".hero-slide"));
  const dots = Array.from(slider.querySelectorAll(".slider-dot"));
  const prevBtn = slider.querySelector(".slider-prev");
  const nextBtn = slider.querySelector(".slider-next");
  const pauseBtn = slider.querySelector(".slider-pause-btn");
  const pauseLabel = slider.querySelector("[data-pause-label]");

  if (slides.length === 0) return;

  // Apply heroFallbackTint from config to each slide
  const tints = getConfigValue("slider.heroFallbackTint") || {};
  slides.forEach((slide) => {
    const tintKey = slide.getAttribute("data-tint-key");
    if (tintKey && tints[tintKey]) {
      slide.style.setProperty("--slide-tint", tints[tintKey]);
    }

    // Hide missing hero <img> cleanly so CSS stone-texture + tint fallback shows
    const img = slide.querySelector(".hero-slide-img");
    if (img) {
      const hideImg = () => {
        img.style.display = "none";
      };
      if (img.complete && img.naturalWidth === 0) {
        hideImg();
      } else {
        img.addEventListener("error", hideImg, { once: true });
      }
    }
  });

  const intervalMs = Number(getConfigValue("slider.slideIntervalMs")) || 2000;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let currentIndex = 0;
  let timerId = null;
  let isUserPaused = reducedMotion;
  let isHoverOrFocusPaused = false;

  const showSlide = (nextIndex) => {
    currentIndex = (nextIndex + slides.length) % slides.length;
    slides.forEach((slide, index) => {
      const active = index === currentIndex;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    dots.forEach((dot, index) => {
      const active = index === currentIndex;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-pressed", String(active));
    });
  };

  const stopTimer = () => {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  };

  const startTimer = () => {
    stopTimer();
    if (isUserPaused || isHoverOrFocusPaused || reducedMotion) return;
    timerId = window.setInterval(() => {
      showSlide(currentIndex + 1);
    }, intervalMs);
  };

  const updatePauseButton = () => {
    if (!pauseBtn || !pauseLabel) return;
    pauseBtn.setAttribute("aria-pressed", String(isUserPaused));
    pauseBtn.setAttribute("aria-label", isUserPaused ? "Play slideshow" : "Pause slideshow");
    pauseLabel.textContent = isUserPaused ? "Play" : "Pause";
  };

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      showSlide(currentIndex - 1);
      startTimer();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      showSlide(currentIndex + 1);
      startTimer();
    });
  }

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      showSlide(index);
      startTimer();
    });
  });

  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      isUserPaused = !isUserPaused;
      updatePauseButton();
      if (isUserPaused) stopTimer();
      else startTimer();
    });
  }

  // Pause on hover and keyboard focus
  slider.addEventListener("mouseenter", () => {
    isHoverOrFocusPaused = true;
    stopTimer();
  });

  slider.addEventListener("mouseleave", () => {
    isHoverOrFocusPaused = false;
    startTimer();
  });

  slider.addEventListener("focusin", () => {
    isHoverOrFocusPaused = true;
    stopTimer();
  });

  slider.addEventListener("focusout", (event) => {
    if (!slider.contains(event.relatedTarget)) {
      isHoverOrFocusPaused = false;
      startTimer();
    }
  });

  // Keyboard Left / Right arrow support when focus is inside slider
  slider.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showSlide(currentIndex - 1);
      startTimer();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showSlide(currentIndex + 1);
      startTimer();
    }
  });

  // Mobile touch swipe support
  let touchStartX = 0;
  let touchEndX = 0;

  slider.addEventListener(
    "touchstart",
    (event) => {
      touchStartX = event.changedTouches[0].clientX;
    },
    { passive: true }
  );

  slider.addEventListener(
    "touchend",
    (event) => {
      touchEndX = event.changedTouches[0].clientX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) showSlide(currentIndex + 1);
        else showSlide(currentIndex - 1);
        startTimer();
      }
    },
    { passive: true }
  );

  showSlide(0);
  updatePauseButton();
  startTimer();
}

function initMissingImageHiding() {
  document.querySelectorAll("[data-image-slot] img").forEach((img) => {
    const slot = img.closest("[data-image-slot]");
    if (!slot) return;

    const hideSlot = () => {
      slot.hidden = true;
    };

    if (img.complete && img.naturalWidth === 0) {
      hideSlot();
    } else {
      img.addEventListener("error", hideSlot, { once: true });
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

function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (elements.length === 0) return;

  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    typeof IntersectionObserver === "undefined"
  ) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach((el) => observer.observe(el));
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
      formStatus.textContent = `Formspree endpoint is not set yet. Paste your Formspree URL in js/site-config.js (formspreeEndpoint), or email us at ${email}.`;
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
