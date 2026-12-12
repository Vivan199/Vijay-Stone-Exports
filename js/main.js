/* ==========================================================================
   Vijay Stone Exports — Multi-Page JavaScript
   Handles:
   1. Sticky header shadow on scroll
   2. Accessible mobile menu toggle
   3. Applying SITE_CONFIG (phone, WhatsApp, email, address, minimumOrder,
      heroFallbackTints, optional rows, Google Map embed, Formspree)
   4. Home Hero Slider (4 slides, 2000 ms autoplay, 600 ms crossfade, pause/play,
      hover/focus pause, keyboard arrows, mobile swipe, reduced-motion guard)
   5. Hiding any image slot cleanly if an image fails to load
   6. Showing "Download Product Catalogue (PDF)" only if /assets/catalogue.pdf exists
   7. Rendering FAQ section from SITE_CONFIG on Contact Us (hidden if empty)
   8. Pre-selecting product in Contact form from ?product= query parameter
   9. Formspree enquiry submission
   10. Subtle scroll fade-in via IntersectionObserver
   ========================================================================== */

if (
  "IntersectionObserver" in window &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  document.documentElement.classList.add("js-ready");
}

document.addEventListener("DOMContentLoaded", () => {
  initStickyHeader();
  initMobileNav();
  initCopyrightYear();
  applySiteConfig();
  initHeroSlider();
  initMissingImageHiders();
  initCatalogueButton();
  initFaqSection();
  applyQueryProductSelection();
  initEnquiryForm();
  initScrollReveal();
});

function initStickyHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const updateScrollState = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  updateScrollState();
  window.addEventListener("scroll", updateScrollState, { passive: true });
}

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
  return path
    .split(".")
    .reduce((obj, key) => (obj && obj[key] !== undefined ? obj[key] : ""), config);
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

  const baseWaUrl = contact.whatsappUrl
    ? contact.whatsappUrl.replace(/\/$/, "")
    : contact.whatsappNumber
      ? `https://wa.me/${contact.whatsappNumber}`
      : "";

  if (baseWaUrl) {
    const message = encodeURIComponent(
      contact.whatsappMessage ||
        "Hello Vijay Stone Exports, I would like a quote for calibrated Indian sandstone slabs."
    );
    const waUrl = `${baseWaUrl}?text=${message}`;
    document.querySelectorAll("[data-config-whatsapp]").forEach((el) => {
      el.setAttribute("href", waUrl);
    });
  }

  // Update standalone config value nodes (not nested in [data-config-row])
  document.querySelectorAll("[data-config-value]").forEach((el) => {
    if (el.closest("[data-config-row]")) return;
    const key = el.getAttribute("data-config-value");
    const val = key ? getConfigValue(key) : "";
    if (typeof val === "string" && val.trim() !== "") {
      el.textContent = val.trim();
    }
  });

  // Show or hide optional rows based on whether their config value is non-empty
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

  // Google Map link & embedded map (hidden if address is empty)
  const address = typeof contact.address === "string" ? contact.address.trim() : "";
  const customMapUrl = typeof contact.mapUrl === "string" ? contact.mapUrl.trim() : "";

  const mapSection = document.querySelector("[data-config-map-section]");
  const mapEmbed = document.querySelector("[data-config-map-embed]");
  if (mapSection && mapEmbed) {
    if (address) {
      mapEmbed.setAttribute(
        "src",
        `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=14&ie=UTF8&iwloc=&output=embed`
      );
      mapSection.hidden = false;
    } else {
      mapSection.hidden = true;
    }
  }

  const mapRow = document.querySelector("[data-config-map-row]");
  const mapLink = document.querySelector("[data-config-map-link]");
  if (mapRow && mapLink) {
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

  // Hero fallback tints per variety
  const tints = config.heroFallbackTints || {};
  document.querySelectorAll("[data-hero-variety]").forEach((slide) => {
    const variety = slide.getAttribute("data-hero-variety");
    if (variety && tints[variety]) {
      slide.style.setProperty("--hero-tint", tints[variety]);
    }
  });

  // Formspree endpoint
  const form = document.getElementById("enquiry-form");
  if (form && config.formspreeEndpoint) {
    form.setAttribute("action", config.formspreeEndpoint);
  }
}

function initHeroSlider() {
  const slider = document.querySelector("[data-hero-slider]");
  if (!slider) return;

  const slides = Array.from(slider.querySelectorAll("[data-hero-slide]"));
  const dots = Array.from(slider.querySelectorAll("[data-hero-dot]"));
  const prevBtn = slider.querySelector("[data-hero-prev]");
  const nextBtn = slider.querySelector("[data-hero-next]");
  const pauseBtn = slider.querySelector("[data-hero-pause]");
  const pauseText = slider.querySelector("[data-hero-pause-text]");
  const pauseIcon = slider.querySelector("[data-hero-pause-icon]");
  const playIcon = slider.querySelector("[data-hero-play-icon]");

  if (slides.length === 0) return;

  // Handle missing hero images gracefully without placeholder text
  slides.forEach((slide) => {
    const img = slide.querySelector(".hero-slide-img");
    if (!img) return;

    const hideBrokenImg = () => {
      img.hidden = true;
    };
    const showLoadedImg = () => {
      img.hidden = false;
    };

    if (img.loading !== "lazy" && img.complete) {
      if (img.naturalWidth === 0) hideBrokenImg();
      else showLoadedImg();
    } else {
      img.addEventListener("error", hideBrokenImg, { once: true });
      img.addEventListener("load", showLoadedImg, { once: true });
    }
  });

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const configuredInterval = Number(getConfigValue("slideIntervalMs"));
  const intervalMs = Number.isFinite(configuredInterval) && configuredInterval >= 500
    ? configuredInterval
    : 2000;

  let currentIndex = 0;
  let userPaused = prefersReducedMotion;
  let isHovered = false;
  let hasFocusWithin = false;
  let timerId = null;

  const updateSlideAccessibility = (activeIdx) => {
    slides.forEach((slide, idx) => {
      const isActive = idx === activeIdx;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));

      slide.querySelectorAll("a, button").forEach((focusable) => {
        if (isActive) {
          focusable.removeAttribute("tabindex");
        } else {
          focusable.setAttribute("tabindex", "-1");
        }
      });
    });

    dots.forEach((dot, idx) => {
      const isActive = idx === activeIdx;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-selected", String(isActive));
      dot.setAttribute("aria-current", isActive ? "true" : "false");
    });
  };

  const goToSlide = (nextIdx) => {
    currentIndex = (nextIdx + slides.length) % slides.length;
    updateSlideAccessibility(currentIndex);
  };

  const updatePauseUi = () => {
    if (!pauseBtn) return;
    pauseBtn.setAttribute("aria-pressed", String(userPaused));
    pauseBtn.setAttribute(
      "aria-label",
      userPaused ? "Play slideshow" : "Pause slideshow"
    );
    if (pauseText) {
      pauseText.textContent = userPaused ? "Play" : "Pause";
    }
    if (pauseIcon && playIcon) {
      pauseIcon.hidden = userPaused;
      playIcon.hidden = !userPaused;
    }
  };

  const stopTimer = () => {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  };

  const startTimer = () => {
    stopTimer();
    if (prefersReducedMotion || userPaused || isHovered || hasFocusWithin) {
      return;
    }
    timerId = window.setInterval(() => {
      goToSlide(currentIndex + 1);
    }, intervalMs);
  };

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      goToSlide(currentIndex - 1);
      startTimer();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      goToSlide(currentIndex + 1);
      startTimer();
    });
  }

  dots.forEach((dot, idx) => {
    dot.addEventListener("click", () => {
      goToSlide(idx);
      startTimer();
    });
  });

  if (pauseBtn) {
    if (prefersReducedMotion) {
      userPaused = true;
    }
    updatePauseUi();

    pauseBtn.addEventListener("click", () => {
      userPaused = !userPaused;
      updatePauseUi();
      if (userPaused) {
        stopTimer();
      } else {
        startTimer();
      }
    });
  }

  slider.addEventListener("mouseenter", () => {
    isHovered = true;
    stopTimer();
  });

  slider.addEventListener("mouseleave", () => {
    isHovered = false;
    startTimer();
  });

  slider.addEventListener("focusin", () => {
    hasFocusWithin = true;
    stopTimer();
  });

  slider.addEventListener("focusout", (event) => {
    if (!slider.contains(event.relatedTarget)) {
      hasFocusWithin = false;
      startTimer();
    }
  });

  slider.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToSlide(currentIndex - 1);
      startTimer();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goToSlide(currentIndex + 1);
      startTimer();
    }
  });

  // Mobile swipe support
  let touchStartX = null;
  let touchStartY = null;

  slider.addEventListener(
    "touchstart",
    (event) => {
      if (event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    },
    { passive: true }
  );

  slider.addEventListener(
    "touchend",
    (event) => {
      if (touchStartX === null || touchStartY === null || event.changedTouches.length === 0) {
        return;
      }
      const dx = event.changedTouches[0].clientX - touchStartX;
      const dy = event.changedTouches[0].clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;

      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) {
          goToSlide(currentIndex + 1);
        } else {
          goToSlide(currentIndex - 1);
        }
        startTimer();
      }
    },
    { passive: true }
  );

  goToSlide(0);
  startTimer();
}

function initMissingImageHiders() {
  document.querySelectorAll("[data-hide-slot-on-error]").forEach((img) => {
    const slot = img.closest("[data-image-slot]") || img;
    const hideSlot = () => {
      slot.hidden = true;
    };
    const showSlot = () => {
      slot.hidden = false;
    };

    if (img.loading !== "lazy" && img.complete) {
      if (img.naturalWidth === 0) hideSlot();
      else showSlot();
    } else {
      img.addEventListener("error", hideSlot, { once: true });
      img.addEventListener("load", showSlot, { once: true });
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

function initScrollReveal() {
  const targets = Array.from(document.querySelectorAll("[data-reveal]"));
  if (targets.length === 0) return;

  if (!document.documentElement.classList.contains("js-ready")) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
