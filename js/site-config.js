/* ==========================================================================
   Vijay Stone Exports — Central Site Configuration
   Edit contact details, address, minimum order, slider timing, hero fallback
   tints, company info, slab tolerances, Formspree URL, and FAQ answers here.
   Any optional row left empty ("") is automatically hidden.
   ========================================================================== */

window.SITE_CONFIG = {
  // 1. CONTACT DETAILS (used across Top Bar, Contact Us, Footer, Map, and WhatsApp)
  contact: {
    phoneDisplay: "+91 89059 42649",
    phoneHref: "tel:+918905942649",
    whatsappNumber: "918905942649",
    whatsappUrl: "https://wa.me/918905942649",
    whatsappMessage:
      "Hello Vijay Stone Exports, I would like a quote for calibrated Indian sandstone slabs.",
    email: "info@vijaystoneexports.com",
    location: "Kota, Rajasthan, India",
    address: "G1-133, RIICO Industrial Area, Ranpur, Rajasthan 325003, India",
    mapUrl: "" // Optional custom Google Maps link; auto-generated from address if ""
  },

  // 2. ORDER & HERO SLIDER SETTINGS
  minimumOrder: "1 container",
  slideIntervalMs: 2000,

  // Used only when a hero photo file (/assets/images/hero-*.jpg) is missing
  heroFallbackTints: {
    "kandla-grey": "#8A8178",
    "raj-green": "#9C8F73",
    "autumn-brown": "#A8703F",
    "buff": "#A87D70"
  },

  // 3. COMPANY DETAILS (rows left "" are hidden on About and Footer)
  company: {
    location: "Kota, Rajasthan, India",
    experience: "", // Years in business — hidden until filled
    iec: ""         // 10-digit DGFT IEC code — hidden until filled
  },

  // 4. CALIBRATED SLAB SPECS (rows left "" are hidden on Products & Product pages)
  calibratedSpecs: {
    thickness: "",            // Example: "22 mm"
    tolerance: "",            // Example: "±1.5 mm" (thickness tolerance)
    dimensionalTolerance: "", // Example: "±2 mm"
    loadingPerContainer: ""   // Example: "Approx. XXX m² per 20ft container"
  },

  // 5. FORMSPREE ENDPOINT
  // Sign up free at https://formspree.io, create a form, and paste your URL below:
  // Example: "https://formspree.io/f/xabcdefg"
  formspreeEndpoint: "https://formspree.io/f/YOUR_FORM_ID",

  // 6. FAQ SECTION ON CONTACT US (hidden automatically while all answers are "")
  faqs: [
    {
      id: "minimum-order",
      question: "What is the minimum order quantity?",
      answer: ""
    },
    {
      id: "lead-time",
      question: "What is the lead time for calibrated sandstone slabs?",
      answer: ""
    },
    {
      id: "payment-terms",
      question: "What payment terms do you accept?",
      answer: ""
    },
    {
      id: "ports",
      question: "Which Indian ports do you dispatch from?",
      answer: ""
    }
  ]
};
