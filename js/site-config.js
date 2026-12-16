/* ==========================================================================
   Vijay Stone Exports — Central Site Configuration
   Edit contact details, company info, slider timing/tints, slab specs,
   and your Formspree URL here. Any optional row left "" is hidden.
   ========================================================================== */

window.SITE_CONFIG = {
  // 1. CONTACT DETAILS (used in Top Bar, Contact Us, Map, Footer, and WhatsApp)
  contact: {
    phoneDisplay: "+91 89059 42649",
    phoneHref: "tel:+918905942649",
    whatsappNumber: "918905942649",
    whatsappMessage:
      "Hello Vijay Stone Exports, I would like a quote for calibrated Indian sandstone slabs.",
    email: "info@vijaystoneexports.com",
    location: "Kota, Rajasthan, India",
    address: "G1-133, RIICO Industrial Area, Ranpur, Rajasthan 325003, India",
    mapLat: 25.062001,
    mapLng: 75.845271
  },

  // 2. COMPANY DETAILS (rows left "" stay hidden)
  company: {
    location: "Kota, Rajasthan, India",
    experience: "", // Years in business — hidden until filled
    iec: ""         // 10-digit DGFT IEC code — hidden until filled
  },

  // 3. CALIBRATED SLAB SPECS (rows left "" stay hidden)
  calibratedSpecs: {
    thickness: "18 mm, 20 mm and 22 mm (other thicknesses as required)",
    tolerance: "",            // Example: "±1.5 mm" — hidden until filled
    dimensionalTolerance: "", // Example: "±2 mm" — hidden until filled
    loadingPerContainer: "",  // Example: "Approx. XXX m² per 20ft container"
    minimumOrder: "1 container"
  },

  // 4. HOME HERO SLIDER SETTINGS
  slider: {
    slideIntervalMs: 5000,
    heroFallbackTint: {
      kandlaGrey: "#8A8178",
      rajGreen: "#9C8F73",
      autumnBrown: "#A8703F",
      buff: "#A87D70"
    }
  },

  // 5. FORMSPREE ENDPOINT
  // Sign up free at https://formspree.io, create a form, and paste your URL below:
  // Example: "https://formspree.io/f/xabcdefg"
  formspreeEndpoint: "https://formspree.io/f/YOUR_FORM_ID"
};
