/** Generic system layers for the diagram on /experience: never internal service names. */
export const LAYERS = ["Storefront & apps", "Services", "Cache & queue", "Database"] as const;
export type Layer = (typeof LAYERS)[number];

export type WorkItem = {
  title: string;
  area: "Backend" | "Database" | "Frontend" | "Mobile" | "Platform";
  /** Layers the work touched, read off its tech and detail. Required for items shown on the layer diagram. */
  layers?: Layer[];
  summary: string;
  detail: string;
  tech: string[];
};

export type Experience = {
  company: string;
  org?: string;
  role: string;
  period: string;
  location: string;
  intro: string;
  stack: string[];
  work: WorkItem[];
};

export const experience: Experience[] = [
  {
    company: "TMRW — House of Brands",
    org: "Aditya Birla Fashion & Retail",
    role: "Software Development Engineer Intern",
    period: "Jun 2026 — Present",
    location: "Bangalore, India",
    intro:
      "TMRW runs the commerce platform behind several D2C fashion brands — a set of Node.js services for inventory, orders, serviceability and catalogue, an internal admin console, and the Shopify storefronts and React Native apps customers actually use. I have worked at every layer of it.",
    stack: ["Node.js", "NestJS", "MongoDB", "Redis", "Kafka", "React", "React Native", "Shopify Liquid"],
    work: [
      {
        title: "Warehouse enable/disable, end to end across three services",
        area: "Backend",
        layers: ["Services", "Cache & queue", "Database"],
        summary:
          "Taking a warehouse offline has to reach inventory, serviceability and the admin console without leaving any of them stale.",
        detail:
          "I built the flow across all three: an endpoint that receives the disable request, a Redis broadcast that clears the dependent caches, a status check that confirms the delivery-partner update landed, and a two-pass database update. Inventory for the disabled warehouse is zeroed by a background job rather than inline, so the request returns quickly and the heavy write happens off the request path. The reverse enable flow and the resync path were built alongside it, with explicit handling for invalid state transitions instead of silent no-ops.",
        tech: ["NestJS", "Redis pub/sub", "Kafka", "MongoDB", "Background jobs"],
      },
      {
        title: "Shared Redis pub/sub module with publisher and subscriber split",
        area: "Platform",
        layers: ["Services", "Cache & queue"],
        summary:
          "Two services had grown their own copies of the same Redis wiring, and neither recovered when the connection dropped.",
        detail:
          "I pulled the duplicated code into one shared RedisModule and separated the publisher from the subscriber, which a single Redis client cannot do cleanly — a connection in subscriber mode refuses ordinary commands. I added resubscribe-on-reconnect, so a dropped connection no longer leaves a service silently deaf to cache-invalidation messages, and standardised the channel naming so a typo in a channel string fails visibly rather than publishing into the void.",
        tech: ["Redis", "NestJS", "Node.js"],
      },
      {
        title: "Order and product API optimisation with MongoDB projections",
        area: "Database",
        layers: ["Services", "Database"],
        summary:
          "Order and product endpoints were returning whole documents to callers that needed a handful of fields.",
        detail:
          "I added projection support across the order and catalogue services so callers request only the fields they use. The part that needed care was backwards compatibility: cart and checkout depend on sizes, garment details and brand being present, and had always failed loudly when they were missing. I made the relaxed behaviour conditional — a missing field is tolerated only when a projection was explicitly requested, so unprojected responses still throw for existing callers. Tests cover both paths, and one asserts that a projected response matches the corresponding slice of the full document.",
        tech: ["MongoDB", "NestJS", "Node.js", "Jest"],
      },
      {
        title: "Batched, parallel fetch for the wishlist API",
        area: "Backend",
        layers: ["Services", "Database"],
        summary: "Wishlist responses were assembled one product at a time.",
        detail:
          "I batched the product lookups and ran the batches in parallel, with null handling for products that have since been delisted so a single missing item cannot fail the whole response.",
        tech: ["Node.js", "MongoDB"],
      },
      {
        title: "Product filter API and listing page performance",
        area: "Frontend",
        layers: ["Storefront & apps", "Services"],
        summary:
          "Every filter interaction on a listing page triggered a full round trip for a payload that was largely unchanged.",
        detail:
          "I cached the reusable segments of the filter payload and moved filter state transitions to the client, which cut payload size by about 60% and removed a request per interaction. Alongside it: grid layout cached on the search listing page, and skeletons sized before the final paint so the layout stops shifting as products load.",
        tech: ["React", "REST APIs", "JavaScript", "Shopify Liquid"],
      },
      {
        title: "Customer-facing storefront features, built and shipped",
        area: "Frontend",
        layers: ["Storefront & apps"],
        summary:
          "Discovery and conversion surfaces on the Veirdo and Wrogn storefronts.",
        detail:
          "Center Stage, a reel-based shoppable discovery feed, plus PLP Revamp 2.0, LookBook and Shop the Look. On the cart and PDP side: a centralised add-to-cart flow that behaves consistently on mobile and desktop, per-size inventory, estimated delivery dates, and size changes from the cart that re-check available quantity before committing.",
        tech: ["React", "Shopify Liquid", "JavaScript", "Figma handoff"],
      },
      {
        title: "A/B testing and variant bucketing on the storefront",
        area: "Frontend",
        layers: ["Storefront & apps"],
        summary: "Experiments were visibly flickering between variants on first paint.",
        detail:
          "I set up bucketing so a visitor is assigned a variant before anything variant-dependent renders, and kept default UI hidden until the assignment resolves. That removed the flash of the control variant that was contaminating the experiment and looking broken to users.",
        tech: ["JavaScript", "A/B testing", "Shopify Liquid"],
      },
      {
        title: "React Native app stability on Android and iOS",
        area: "Mobile",
        layers: ["Storefront & apps"],
        summary: "A set of native crashes in the brand apps' WebView layer.",
        detail:
          "I traced and fixed crashes in the Android view hierarchy and WebView initialisation, and an iOS authorisation-block crash, guarded a user-agent call that could throw on some devices, and upgraded react-native-webview across two major versions. I also split back-button behaviour by platform — exit on Android, reset to home on iOS — to match what users expect on each.",
        tech: ["React Native", "Android", "iOS", "WebView"],
      },
    ],
  },
  {
    company: "AlgoUniversity",
    role: "Software Development Engineer Extern",
    period: "Jul 2025 — Sep 2025",
    location: "Remote",
    intro:
      "Built an online judge from scratch — the API, the sandbox that runs submitted code, and the deployment pipeline.",
    stack: ["Node.js", "Express.js", "MongoDB", "Docker", "AWS EC2", "GitHub Actions"],
    work: [
      {
        title: "Online judge that handles 100 submissions at once",
        area: "Backend",
        summary: "A REST API for problems, submissions and verdicts.",
        detail:
          "Node.js and Express with MongoDB, JWT and bcrypt authentication, and a React client. Designed so that judging capacity scales horizontally rather than by making one process bigger. In load tests it judged 100 simultaneous submissions without a failure, by queueing runs inside a 512 MB sandbox.",
        tech: ["Node.js", "Express.js", "MongoDB", "JWT"],
      },
      {
        title: "Sandboxed execution microservice for untrusted code",
        area: "Platform",
        summary: "C++, Java and Python submissions run with hard boundaries.",
        detail:
          "Each submission runs as its own temporary user inside a Docker sandbox, with time, memory, process and output limits. It can't read the service's secrets, see other submissions or leave anything running, and CI attacks the sandbox on every push to prove it.",
        tech: ["Docker", "Node.js", "Linux"],
      },
      {
        title: "75% faster problem pages, and an automated release path",
        area: "Database",
        summary: "Indexing for the hot queries and a CI/CD pipeline.",
        detail:
          "A MongoDB index cut problem-page response time by 75%, from 98 ms to 25 ms, in a load test with 20,000 test cases and 100 concurrent requests. Deployment runs on AWS EC2 through a Docker and GitHub Actions pipeline with unit tests on every push.",
        tech: ["MongoDB", "AWS EC2", "GitHub Actions"],
      },
    ],
  },
];

export const education = {
  institute: "Indian Institute of Information Technology (IIIT), Nagpur",
  degree: "B.Tech, Computer Science and Engineering",
  period: "2023 — 2027",
  cgpa: "8.08 / 10.0",
  coursework: [
    "Operating Systems",
    "Database Management Systems",
    "Computer Networks",
    "Compiler Design",
    "Cryptography",
  ],
};

/** Stable anchor for a work item, used by the layer diagram's pins. */
export const workId = (title: string) => "work-" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
