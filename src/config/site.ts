export const siteConfig = {
  name: "Imperial Home Real Estate",
  url: (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.AUTH_URL ||
    "https://imperialhomerealestate.com"
  ).replace(/\/$/, ""),
  description: "Your trusted partner in finding the perfect property in Pakistan.",
  contact: {
    phone: "+92 333 2834151",
    phone2: "0333 2834151",
    email: "info@imperialhome.com",
    email2: "support@imperialhome.com",
    address: "F-10 Markaz",
    city: "Islamabad, Pakistan",
    businessHours: "Mon - Sat: 9:00 AM - 7:00 PM",
    businessHoursWeekend: "Sunday: Closed",
  },
  social: {
    facebook: "https://facebook.com/imperialhome",
    twitter: "https://twitter.com/imperialhome",
    instagram: "https://instagram.com/imperialhome",
    linkedin: "https://linkedin.com/company/imperialhome",
  },
};
