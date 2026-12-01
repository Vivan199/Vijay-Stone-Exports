/* ==========================================================================
   Vijay Stone Exports — Central Site Configuration
   Edit contact details, company info, Formspree URL, and FAQ answers here.
   Any optional row left empty ("") is automatically hidden on the website.
   ========================================================================== */

window.SITE_CONFIG = {
  // 1. CONTACT DETAILS (used in Contact section, Footer, and WhatsApp button)
  contact: {
    phoneDisplay: "+91 89059 42649",
    phoneHref: "tel:+918905942649",
    whatsappNumber: "918905942649",
    whatsappMessage:
      "Hello Vijay Stone Exports, I would like a quote for calibrated Indian sandstone slabs.",
    email: "info@vijaystoneexports.com",
    // Leave "" to hide the Address row until you are ready to add it
    address: ""
  },

  // 2. COMPANY DETAILS (rows left "" are hidden so no placeholders show)
  company: {
    location: "",         // Example: "Kota, Rajasthan, India"
    experience: "",       // Example: "10+ Years"
    exportCountries: "",  // Example: "UK, Europe, USA, Australia, UAE"
    iec: ""               // Example: "0123456789" (10-digit DGFT IEC code)
  },

  // 3. CALIBRATED SLABS OPTIONAL SPECS (rows left "" are hidden until filled)
  calibratedSpecs: {
    thickness: "",        // Example: "20 mm / 22 mm / 25 mm calibrated"
    loading20ft: "",      // Example: "Approx. XXX sqm / XX crates per 20ft container"
    loading40ft: ""       // Example: "Approx. XXX sqm / XX crates per 40ft container"
  },

  // 4. FORMSPREE ENDPOINT
  // Paste your Formspree URL below, e.g. "https://formspree.io/f/xabcdefg"
  formspreeEndpoint: "https://formspree.io/f/YOUR_FORM_ID",

  // 5. FAQ SECTION (fill in "answer" strings when ready; empty answers stay hidden)
  // If all answers are empty, the entire FAQ section is hidden automatically.
  faqs: [
    {
      id: "minimum-order",
      question: "What is the minimum order quantity?",
      answer: ""
    },
    {
      id: "lead-time",
      question: "What is the usual production and dispatch lead time?",
      answer: ""
    },
    {
      id: "payment-terms",
      question: "What payment terms do you accept?",
      answer: ""
    },
    {
      id: "packing",
      question: "How are the calibrated sandstone slabs packed for export?",
      answer: ""
    },
    {
      id: "ports",
      question: "Which Indian ports do you ship from?",
      answer: ""
    }
  ]
};
