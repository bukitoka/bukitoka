export const projects = [
  {
    number: "01",
    name: "WineAdore",
    category: "E-COMMERCE / FRONTEND",
    description:
      "A wine e-commerce site I built from scratch on the frontend, with corkage and a personal wine cellar alongside the shop, store-credit rewards, and events.",
    outcome: "Built from scratch, with corkage and a wine cellar.",
    stack: ["React 19", "TypeScript", "Custom SSR"],
    href: "https://wineadore.com",
    shot: {
      src: "/work/wineadore-shop-2027.jpg",
      alt: "WineAdore shop page with wine type and price filters",
    },
    moreShots: [
      {
        src: "/work/wineadore-home-2027.jpg",
        alt: "WineAdore home page with a promotion banner",
      },
      {
        src: "/work/wineadore-product-2027.jpg",
        alt: "WineAdore page for a single red wine",
      },
    ],
    phoneShot: {
      src: "/work/wineadore-phone-2027.jpg",
      alt: "WineAdore shop on a phone",
      bar: "#c76d7a",
    },
    kind: "wine",
    year: "2025–2026",
    notes: [
      "Built the customer-facing web app from scratch: shop, corkage, wine cellar, store-credit rewards, and events.",
      "Set up custom server-side rendering, code splitting, and asset optimization.",
    ],
  },
  {
    number: "02",
    name: "AutoCRM",
    category: "CRM / FULL STACK / AUTOMATION",
    description:
      "Sales teams needed to track leads without moving customer data between tools by hand. I connected the sales workspace, reporting, and permissions to automated follow-ups and status updates.",
    outcome: "Follow-ups and data updates handled by background workflows.",
    stack: ["FastAPI", "React", "PostgreSQL", "n8n"],
    href: "https://auto-crm-wheat.vercel.app/",
    shot: {
      src: "/work/autocrm-insights-dark.jpg",
      alt: "AutoCRM dashboard with pipeline and follow-ups",
    },
    // Further screens the laptop slides through after `shot`.
    moreShots: [
      {
        src: "/work/autocrm-deals-dark.jpg",
        alt: "AutoCRM deals board with stages",
      },
      {
        src: "/work/autocrm-inbox-dark.jpg",
        alt: "AutoCRM inbox with a WhatsApp conversation",
      },
      {
        src: "/work/autocrm-assistant-dark.jpg",
        alt: "AutoCRM assistant asking what to work on",
      },
      {
        src: "/work/autocrm-calendar-dark.jpg",
        alt: "AutoCRM calendar for the month",
      },
    ],
    phoneShot: {
      src: "/work/autocrm-phone-dark.jpg",
      alt: "AutoCRM on a phone",
      bar: "#1a1a1c",
    },
    kind: "crm",
    year: "2026",
    notes: [
      "Connected a React sales workspace to a FastAPI backend with role-based permissions.",
      "Integrated n8n and AI workflows for follow-ups, data synchronization, and sales status updates.",
    ],
  },
]
export const experience = [
  {
    company: "WineAdore",
    role: "Frontend Web Developer",
    date: "MAY 2025 — SEP 2026",
    description:
      "Built WineAdore’s wine e-commerce web app from scratch, including the corkage and wine cellar features.",
    highlights: [
      "Built the customer-facing wine e-commerce app from scratch, with corkage, wine cellar, store-credit rewards, and events.",
      "Set up custom server-side rendering, code splitting, and asset optimization for load times and SEO.",
    ],
  },
  {
    company: "Jobseeker Company",
    role: "Full Stack Developer",
    date: "JUN 2024 — MAY 2025",
    description:
      "Mostly maintained the company’s existing career sites and assisted with DevOps.",
    highlights: [
      "Maintained existing career sites, keeping applications already in use running.",
      "Assisted with DevOps configuration and support for those applications.",
      "Also helped maintain the internal backoffice application.",
    ],
  },
  {
    company: "Grune Technology",
    role: "Full Stack Developer",
    date: "JAN 2024 — MAY 2024",
    description:
      "Built a warehouse app for a Japanese liquor company, replacing spreadsheets with digital inventory and delivery tracking.",
    highlights: [
      "Built a warehouse app for a Japanese liquor company, replacing spreadsheets with digital inventory and delivery tracking.",
      "Designed database schemas and reporting queries for stock levels, incoming goods, and delivery schedules.",
      "Added automated tests and documentation for warehouse workflows and daily operations.",
    ],
  },
  {
    company: "MKM Honda",
    role: "Full Stack Developer",
    date: "SEP 2021 — DEC 2023",
    description:
      "Delivered CRM systems for MKM Honda and BPR Kancana, connecting customer operations, loan workflows, and management reports.",
    highlights: [
      "Built CRM systems for MKM Honda and BPR Kancana, moving customer operations online and speeding up loan approvals.",
      "Connected third-party APIs and internal ERP services, and built reports for sales, customer activity, and loan progress.",
      "Supported the systems after launch and resolved production issues.",
    ],
  },
]

export const coreSkills = [
  "TypeScript",
  "React",
  "Next.js",
  "Python",
  "Go",
  "PHP",
  "PostgreSQL",
  "Docker",
]

export const skills = [
  {
    title: "What people use",
    items:
      "TypeScript · React · Next.js · SolidJS · TanStack Start · Tailwind CSS · TanStack Query · WordPress · Shopify · Motion · GSAP",
  },
  {
    title: "What keeps it running",
    items:
      "TypeScript · Python · Go · PHP · FastAPI · Django · Laravel · Gin · NestJS · Express.js · Hono · Elysia · Strapi · Payload CMS · Odoo",
  },
  {
    title: "Where data lives",
    items: "PostgreSQL · MySQL · MongoDB · Redis · RabbitMQ · Meilisearch",
  },
  {
    title: "What joins it together",
    items: "Docker · Linux · DevOps · AWS · GCP · n8n · AI APIs",
  },
]
