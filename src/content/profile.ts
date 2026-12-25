export const profile = {
  name: "Vaibhav Khanna",
  role: "Software Development Engineer",
  headline:
    "Backend And Full-Stack Engineer Working On Commerce Systems At Scale.",
  summary:
    "I am an SDE Intern at TMRW, Aditya Birla Fashion & Retail, where I work across distributed Node.js services, MongoDB and Redis, and the React and Shopify storefronts they serve. Outside work I build systems where concurrency and data correctness are the hard part — a double-entry ledger, an appointment booking engine, an uptime monitor that scales horizontally on PostgreSQL alone.",
  location: "Bangalore, India",
  email: "bt23cse060@iiitn.ac.in",
  phone: "+91 7009181779",
  /** Canonical origin for search engines. */
  site: "https://vaibhav-khanna-portfolio.onrender.com",
  links: {
    github: "https://github.com/Vaibhav-Khanna001",
    linkedin: "https://linkedin.com/in/thevaibhavkhanna",
    /** Version set in vite.config.ts. `?.` because scripts/check-content.ts loads this file without Vite. */
    resume: `/vaibhav-khanna-resume.pdf?v=${import.meta.env?.VITE_RESUME_VERSION}`,
  },
  credentials: [
    { label: "TMRW · ABFRL", detail: "SDE Intern, commerce platform" },
    { label: "IIIT Nagpur", detail: "B.Tech CSE, 2027 · 8.08 CGPA" },
    { label: "IEEE ICCCMLA 2026", detail: "Co-author, accepted" },
  ],
} as const;

export const metrics = [
  {
    value: "60%",
    label: "smaller filter payloads",
    detail: "Product listing pages, TMRW storefronts",
    source: "Measured on the product-filter API at TMRW; internal, not publicly available.",
  },
  {
    value: "3",
    label: "services, one feature",
    detail: "Warehouse state across inventory, serviceability and admin",
    source: "The warehouse enable/disable work, described on the Experience page.",
  },
  {
    value: "1,451",
    label: "TPS, zero shed",
    detail: "Ledgerly ledger core, uniform contention",
    source:
      "Ledgerly benchmark harness (./gradlew benchmark), ordered-row-lock strategy: 1,451 TPS under uniform contention across 40 accounts; 0 of 3,000 requests shed under 60% hot-row contention.",
  },
  {
    value: "1920",
    label: "LeetCode rating",
    detail: "Knight · 500+ problems solved",
    source: "LeetCode contest profile, maximum rating.",
  },
] as const;
