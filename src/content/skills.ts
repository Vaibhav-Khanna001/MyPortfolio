export type SkillGroup = {
  group: string;
  /** Honest tiering — a hiring manager trusts a list that admits its edges. */
  depth: "Production" | "Working" | "Exploring";
  items: string[];
  note: string;
};

export const skills: SkillGroup[] = [
  {
    group: "Backend & APIs",
    depth: "Production",
    items: ["Node.js", "NestJS", "Express.js", "Spring Boot", "REST API design", "Microservices", "Swagger / OpenAPI"],
    note: "Production services at TMRW across inventory, serviceability and catalogue, plus three backends built end to end.",
  },
  {
    group: "Databases & data correctness",
    depth: "Production",
    items: [
      "PostgreSQL",
      "MongoDB",
      "Prisma",
      "TypeORM",
      "SQL (window functions, percentile_cont, LATERAL)",
      "Transactions & isolation levels",
      "Partial & GiST indexes",
      "PostGIS",
    ],
    note: "MongoDB indexing and projections in production; PostgreSQL exclusion constraints, partial unique indexes and constraint triggers in personal work.",
  },
  {
    group: "Concurrency & systems",
    depth: "Working",
    items: [
      "Pessimistic vs optimistic locking",
      "FOR UPDATE SKIP LOCKED",
      "Transactional outbox",
      "Idempotency keys",
      "Deadlock avoidance via lock ordering",
      "Benchmarking & percentile analysis",
    ],
    note: "Benchmarked three overdraft-prevention strategies against one workload and selected on shed requests rather than throughput.",
  },
  {
    group: "Languages",
    depth: "Production",
    items: ["TypeScript", "JavaScript", "Java", "C++", "Python", "SQL"],
    note: "TypeScript in strict mode, with no `any`, across every recent project.",
  },
  {
    group: "Frontend",
    depth: "Production",
    items: ["React 19", "React Compiler", "Next.js", "TanStack Query", "React Router", "Tailwind CSS", "Vite", "Recharts", "Shopify Liquid"],
    note: "Customer-facing commerce surfaces in production at TMRW, and route-level splitting that took a dashboard bundle from 218 kB to 100 kB gzipped.",
  },
  {
    group: "Cloud, DevOps & observability",
    depth: "Working",
    items: ["Docker", "Docker Compose", "GitHub Actions", "AWS EC2", "Nginx", "Prometheus", "Grafana", "Linux", "Git"],
    note: "Multi-stage images, non-root containers, health-gated start order, and structured JSON logging with request IDs and redaction.",
  },
  {
    group: "Testing & quality",
    depth: "Production",
    items: ["Vitest", "Jest", "JUnit", "Playwright", "Testcontainers", "jqwik (property-based)", "k6", "Supertest"],
    note: "370+ tests across the personal projects, including concurrency tests that issue 25 simultaneous requests for one resource.",
  },
  {
    group: "AI-native engineering",
    depth: "Working",
    items: ["Claude Code", "Cursor", "Claude API", "LLM tooling", "RAG", "Prompt engineering"],
    note: "Used daily to scaffold and refactor, with review and edge-case tests written by hand before anything ships.",
  },
  {
    group: "Security",
    depth: "Working",
    items: ["JWT & RBAC", "bcrypt", "SSRF defence", "Rate limiting", "helmet / CSP", "Constant-time comparison", "Secret handling"],
    note: "Applied to the surfaces I built: a server that fetches user-supplied URLs, and a service that executes untrusted code.",
  },
];

/** The answers to the questions an interviewer asks after the demo. */
export const principles = [
  {
    title: "Invariants belong in the database",
    body: "Application code is the layer most likely to change, and the layer a later contributor will route around. Exclusion constraints, partial unique indexes and constraint triggers keep holding when the code above them is rewritten.",
  },
  {
    title: "Measure before choosing, and report percentiles",
    body: "I benchmarked three concurrency strategies rather than picking the one with the better reputation. A mean would have hidden a bimodal latency distribution; p99 and shed-request counts changed the decision.",
  },
  {
    title: "Design the failure path with the feature",
    body: "Reschedule secures the new slot before releasing the old one. Alerts are sent only after commit. A disabled warehouse zeroes its inventory in a background job rather than on the request. The unhappy path is part of the design.",
  },
  {
    title: "Keep existing callers failing loudly",
    body: "When I added projections to the order API, the relaxed behaviour applied only to callers that asked for a projection. Cart and checkout still throw on a genuinely missing field, because quietly tolerating one would have turned a clear error into a wrong order.",
  },
  {
    title: "Delete more than I add",
    body: "A large share of my commits at work remove dead code, duplicated modules and tests that assert nothing. Consolidating two copies of the same Redis wiring into one shared module was worth more than any feature I shipped that week.",
  },
  {
    title: "AI speeds up the typing, not the judgement",
    body: "I use coding agents daily and review what they produce. The tests and the edge cases are mine.",
  },
];
