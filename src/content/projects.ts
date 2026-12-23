export type Project = {
  slug: string;
  name: string;
  tagline: string;
  /** One line summarising what the project is. */
  thesis: string;
  status: "Live" | "Complete" | "In development";
  period: string;
  stack: string[];
  stats: { value: string; label: string }[];
  problem: string;
  /** The engineering decisions behind the build. */
  decisions: { title: string; body: string }[];
  /** The main technical narrative of the project. */
  deepDive: {
    title: string;
    body: string[];
    code?: { language: string; caption: string; source: string };
    proof: string;
  };
  table?: { caption: string; headers: string[]; rows: string[][] };
  links: { github?: string; demo?: string; note?: string };
  /** Real screenshot (public/work/), shown beside the list on /work for pointer devices. */
  preview?: { src: string; width: number; height: number; alt: string };
  flagship: true;
};

export const flagshipProjects: Project[] = [
  {
    slug: "ledgerly",
    name: "Ledgerly",
    tagline: "Double-entry ledger and payments core",
    thesis:
      "A ledger core of the kind a payments company builds once and then relies on. Money is never created, destroyed or silently rewritten, and the invariants that make that true live in PostgreSQL rather than in application code.",
    status: "Complete",
    period: "2026",
    stack: ["Java 21", "Spring Boot 3.5", "PostgreSQL 17", "React 19", "Gradle", "jqwik", "Prometheus", "Grafana"],
    stats: [
      { value: "11,000", label: "lines of source" },
      { value: "100+", label: "tests, incl. property-based" },
      { value: "10", label: "versioned migrations" },
      { value: "3", label: "concurrency strategies benchmarked" },
    ],
    problem:
      "A ledger's whole job is that many transactions want the same account at the same time. The happy path is straightforward; contention, idempotency and the eventual disagreement between a cached balance and the log are not. Ledgerly is deliberately not a wallet app — there is no checkout and no catalogue — so that the whole surface area is the accounting core.",
    decisions: [
      {
        title: "Postings are signed integers, so double-entry becomes one arithmetic statement",
        body: "A posting stores +1000 or −1000 minor units rather than a magnitude plus a direction flag. That turns 'debits equal credits' into SUM(amount_minor) = 0, which PostgreSQL enforces unaided through a deferred constraint trigger. Amounts are integer minor units throughout, because binary floating point cannot represent 0.01 exactly.",
      },
      {
        title: "Append-only has two independent locks on it, because one is not enough",
        body: "Revoking UPDATE and DELETE from the application role covers the application, including code paths written later. It does not cover the table owner, who bypasses privileges entirely, so triggers handle that case. The test suite runs an unbalanced COMMIT as the schema owner and confirms it is refused.",
      },
      {
        title: "Available balance is asymmetric, and the obvious formula hands out money",
        body: "natural(posted + pending) treats an inbound hold as settled, so a merchant with a ₹30,000 authorization against them could spend ₹30,000 nobody has paid. The formula has to be conservative in both directions: natural(posted) + LEAST(0, natural(pending)). The symmetric version passes every single-sided test, so this surfaced only once a two-sided case was written.",
      },
      {
        title: "Idempotency is a key plus a request fingerprint",
        body: "Thirty-two simultaneous duplicates of one request move money once. Reusing a key with a different body returns 409 rather than replaying the stored result for an operation the caller did not ask for.",
      },
      {
        title: "Partitioning the log by month helps retention and hurts the main query",
        body: "DETACH PARTITION replaces a multi-hour DELETE, and a time-bounded query touches 1 partition instead of 31. An account statement, however, filters on account_id rather than created_at, so it cannot prune and must consult every month. The trade-off is measured in the test suite rather than reasoned about.",
      },
    ],
    deepDive: {
      title: "The benchmark that decided the architecture",
      body: [
        "Three ways to prevent an overdraft — ordered pessimistic row locks, optimistic compare-and-swap, and SERIALIZABLE with retries — implemented behind one interface and measured against an identical workload.",
        "Ordered pessimistic locking came out ahead on every axis, at both contention levels — the opposite of the usual intuition that optimistic concurrency is faster. Optimistic concurrency wins when conflicts are rare, and in a ledger they are not.",
        "The deciding detail was not throughput but shed load. At 60% hot-row skew, serializable-retry abandoned 478 of 3,000 requests and optimistic-cas 309, returning 503 once their retry budgets ran out. Pessimistic locking queued instead of retrying: contention cost it latency and never cost it a request, which for a payments API matters more than the throughput gap.",
        "Optimistic CAS had the best p50 and nearly the worst p99 — 14 ms against 366 ms on the hot row. The distribution is bimodal: whoever wins the swap commits immediately, whoever loses pays for every retry. A mean would have hidden that, so the harness reports percentiles only.",
      ],
      proof:
        "Reproducible with ./gradlew benchmark. Absolute throughput moves by roughly a third with machine load, but the ranking was identical across three separate runs.",
    },
    table: {
      caption: "Overdraft-prevention strategies under identical load",
      headers: ["Contention", "Strategy", "TPS", "p50", "p99", "Shed"],
      rows: [
        ["Uniform, 40 accounts", "ordered-row-lock", "1451", "12.1 ms", "154 ms", "0"],
        ["", "optimistic-cas", "1192", "13.5 ms", "214 ms", "7"],
        ["", "serializable-retry", "779", "25.7 ms", "238 ms", "3"],
        ["60% on one hot row", "ordered-row-lock", "594", "48.4 ms", "176 ms", "0"],
        ["", "optimistic-cas", "389", "14.0 ms", "366 ms", "309"],
        ["", "serializable-retry", "283", "52.8 ms", "359 ms", "478"],
      ],
    },
    links: {
      note: "Private repository — walkthrough available on request.",
    },
    flagship: true,
  },
  {
    slug: "queuezero",
    preview: { src: "/work/queuezero.webp", width: 960, height: 645, alt: "QueueZero doctor dashboard: today's patients and the week's slot grid" },
    name: "QueueZero",
    tagline: "Clinic appointment booking with no double-bookings",
    thesis:
      "A complete clinic booking product — doctor availability, patient booking, rescheduling, outcomes and reviews — built around one hard requirement: when two patients click the same slot at the same moment, exactly one booking is created.",
    status: "Live",
    period: "2026",
    stack: ["React 19", "NestJS", "PostgreSQL 16", "Prisma", "TypeScript", "TanStack Query", "Docker", "GitHub Actions"],
    stats: [
      { value: "56", label: "automated tests" },
      { value: "8,400", label: "lines of source" },
      { value: "25 → 1", label: "concurrent bookings, one winner" },
      { value: "2", label: "independent safety layers" },
    ],
    problem:
      "Small clinics still take appointments by phone or a paper register, so the receptionist becomes the bottleneck and the same slot gets promised twice. Moving bookings online fixes the queue but introduces a subtler bug: a 'check the slot is free, then save the booking' flow lets two concurrent requests both see the slot as free, and both patients get a confirmation.",
    decisions: [
      {
        title: "Notifications are written in the same transaction as the change they describe",
        body: "A notification cannot exist without its change, or go missing after it. This is the transactional-outbox pattern applied to in-app notifications, closing the dual-write window where a booking commits and its alert is lost.",
      },
      {
        title: "Overlapping availability is impossible at the schema level",
        body: "A PostgreSQL GiST exclusion constraint on (doctor_id, tstzrange(starts_at, ends_at)) refuses overlapping slots outright. Ten overlapping batch-publish requests sent simultaneously resolve to one success.",
      },
      {
        title: "Guards run before validation, so authorization never depends on a well-formed body",
        body: "JWT auth guard → roles guard → validation pipe → controller. A patient calling a doctor-only endpoint gets 403 even with an invalid payload. Strict validation rejects unknown fields, so a client cannot slip 'status' into a request.",
      },
      {
        title: "Reschedule secures the new slot before releasing the old one",
        body: "The ordering is deliberate: a failed reschedule leaves the patient with their original appointment rather than with nothing. Two patients competing for the same new slot has its own end-to-end test.",
      },
      {
        title: "Time-zone correctness is tested, not assumed",
        body: "Frontend unit tests run in Europe/London so daylight-saving cases — a weekly template spanning the March clock change — are covered on any machine, including a CI runner pinned to UTC.",
      },
    ],
    deepDive: {
      title: "Two independent layers prevent a double booking",
      body: [
        "The first is an atomic compare-and-set. Rather than reading the slot and then writing to it, the service issues a single conditional UPDATE. PostgreSQL locks the row; the second request waits for the first to commit, re-checks the WHERE clause against the updated row, finds status = 'BOOKED' and updates zero rows. The API turns zero rows updated into 409 Conflict — no explicit locks, no retry loop.",
        "The second is a partial unique index on appointments (slot_id) WHERE status <> 'CANCELLED'. If a later code change skipped the first check, the database would still refuse a second live appointment for that slot. Because the index ignores cancelled rows, a cancellation correctly frees the slot again.",
        "On the losing side the patient sees 'Someone just booked this slot, pick another time', and the slot grid refreshes.",
      ],
      code: {
        language: "sql",
        caption: "The whole concurrency control, in one statement",
        source: `UPDATE slots
SET    status = 'BOOKED'
WHERE  id = $1
  AND  status = 'AVAILABLE'
  AND  starts_at > now();

-- Safety net, independent of application code:
CREATE UNIQUE INDEX appointments_one_live_per_slot
  ON appointments (slot_id)
  WHERE status <> 'CANCELLED';`,
      },
      proof:
        "backend/test/booking.e2e-spec.ts registers 25 patients, sends 25 simultaneous booking requests for one slot, and asserts one 201 Created and twenty-four 409 Conflict. It runs on every push against PostgreSQL 16.",
    },
    links: {
      github: "https://github.com/Vaibhav-Khanna001/QueueZero",
      demo: "https://queuezero-web.onrender.com",
      note: "One-click demo logins, no sign-up. The concurrent-booking demo is at /race. Free tier sleeps when idle, so the first request can take a minute.",
    },
    flagship: true,
  },
  {
    slug: "pulseboard",
    preview: { src: "/work/pulseboard.webp", width: 960, height: 825, alt: "PulseBoard monitors dashboard: uptime bars for each monitor" },
    name: "PulseBoard",
    tagline: "Self-hosted uptime monitoring and public status pages",
    thesis:
      "Scheduled checks across seven probe types, automatic incident detection, latency analytics and a public status page. It scales to several API replicas with no queue and no coordinator — PostgreSQL decides which replica checks which monitor.",
    status: "Live",
    period: "2026",
    stack: ["React 19", "NestJS 12 (ESM)", "PostgreSQL 16", "TypeORM", "Docker Compose", "Nginx", "Playwright", "Prometheus"],
    stats: [
      { value: "217", label: "automated tests" },
      { value: "10,700", label: "lines of source" },
      { value: "7", label: "check types behind one interface" },
      { value: "100 kB", label: "gzipped JS, down from 218 kB" },
    ],
    problem:
      "Small teams usually learn their site is down from a customer. Hosted monitoring solves that but charges per monitor or per seat, and makes your service health depend on another provider. PulseBoard is a self-hosted alternative: one docker compose up starts the checker, the dashboard and a public status page.",
    decisions: [
      {
        title: "Alerts are queued only after the transaction commits",
        body: "An alert cannot announce a change that was rolled back. Delivery runs in the background with a 5 s timeout and three backoff attempts for network errors, 429 and 5xx, while other 4xx responses fail fast. Shutdown waits for alerts still in flight, and with several replicas only the one that recorded the change sends it.",
      },
      {
        title: "No database lock is ever held across a network call",
        body: "The HTTP check runs first; the short transaction that records the result starts after it finishes. A slow or dead endpoint therefore cannot hold a lock and stall the rest of the system. Each check is bounded by its own AbortSignal.timeout, up to 200 concurrently per replica.",
      },
      {
        title: "Webhook secrets are write-only",
        body: "Slack and Discord webhook URLs contain a token, so the API never returns them. Responses report only the destination (alertChannel: 'slack'), the edit form keeps the saved URL unless a new one is pasted, and a test checks the URL appears in no response body.",
      },
      {
        title: "SSRF guard, because the server fetches URLs that users supply",
        body: "Each host is resolved, and private, loopback and link-local addresses are refused, including the cloud metadata endpoint. Redirects are followed one hop at a time so a public URL cannot redirect into the private network. TCP and TLS checks resolve once and connect to that exact address, so a second DNS answer cannot redirect them.",
      },
      {
        title: "A UI that never overstates health",
        body: "Minutes where every check failed, or where no checks ran, render as gaps in the latency chart rather than zeros, which would read as a perfect 0 ms response. When the API stops answering, 'Live' becomes 'Reconnecting' and pages keep their last data with a notice until they recover.",
      },
      {
        title: "Hourly roll-ups with latency histograms keep 90-day stats exact",
        body: "A job folds raw checks into one row per monitor per hour: counts, a latency sum and a 24-bucket histogram. Sums and counts add up exactly across hours, so long-window uptime and averages stay exact; p95 is interpolated from the summed histograms the way Prometheus's histogram_quantile does, landing within 1–2% of the exact value. The job is an idempotent upsert, runs on one replica at a time via pg_try_advisory_xact_lock, and raw checks are deleted only once their hour is final.",
      },
    ],
    deepDive: {
      title: "Scheduling across replicas without a queue",
      body: [
        "The REST API and the scheduler run in the same NestJS process, but the scheduler keeps no timer per monitor. Every five seconds it asks PostgreSQL which monitors are due and claims them in a single statement. The schedule lives in the database, so it survives restarts, and several API replicas can run side by side.",
        "Each replica skips rows another replica has locked. There is no Redis, no job queue and no leader election — PostgreSQL is already the coordinator, and adding a second system would mean two sources of truth about what is due.",
        "An integration test runs eight concurrent claims over 200 due monitors and fails if any monitor is handed out twice. Running the stack with --scale api=3 and querying the shortest gap between consecutive checks of the same monitor shows every gap is at least that monitor's interval.",
      ],
      code: {
        language: "sql",
        caption: "Verifying no monitor was double-checked across three replicas",
        source: `SELECT m.name, m.interval_seconds, min(gap) AS shortest_gap
  FROM (SELECT monitor_id,
               checked_at - lag(checked_at)
                 OVER (PARTITION BY monitor_id ORDER BY checked_at) AS gap
          FROM check_results) t
  JOIN monitors m ON m.id = t.monitor_id
 GROUP BY m.name, m.interval_seconds;`,
      },
      proof:
        "CI runs lint, type checks, and unit and integration tests against a PostgreSQL 16 service container, then builds both Docker images, starts the stack, smoke-tests it through nginx and runs Playwright browser tests against the running system.",
    },
    links: {
      github: "https://github.com/Vaibhav-Khanna001/PulseBoard",
      demo: "https://pulseboard-kpt0.onrender.com",
      note: "Free tier sleeps when idle, so the first request can take a minute. docker compose up — every public monitor is green about 25 seconds later. Demo mode seeds 21 monitors covering all seven check types.",
    },
    flagship: true,
  },
  {
    slug: "lifeline",
    name: "Lifeline",
    tagline: "Real-time emergency blood donor matching",
    thesis:
      "A hospital verifies each request; the system then alerts compatible, eligible donors nearby in widening radius waves, and stops once enough units are committed. Currently in development.",
    status: "In development",
    period: "2026 — ongoing",
    stack: ["React", "NestJS 12 (ESM)", "PostgreSQL 17 + PostGIS 3.5", "Socket.IO", "TypeORM", "Zod", "Testcontainers", "k6"],
    stats: [
      { value: "3 → 8 → 15 km", label: "radius escalation waves" },
      { value: "PostGIS", label: "geospatial donor matching" },
      { value: "Testcontainers", label: "+ k6 load testing" },
      { value: "4", label: "roles, one account model" },
    ],
    problem:
      "When a patient in India needs blood urgently, families fall back on WhatsApp forwards. Requests keep circulating after the need is met, the same few donors get flooded, many responders cannot donate — wrong group, or too soon since their last donation — and nobody can tell whether the need is already filled.",
    decisions: [
      {
        title: "Widening radius waves instead of a broadcast",
        body: "Alerts start at 3 km and widen to 8 km then 15 km only if nobody accepts in time, so the nearest eligible donors are asked first and the reach grows only as urgency demands.",
      },
      {
        title: "A unit is locked atomically on accept",
        body: "Donors cannot double-book a unit even when several accept at the same moment — the same approach as QueueZero, where the cost of getting it wrong is several people travelling to a hospital for one unit of blood.",
      },
      {
        title: "Alerts stop by themselves once the need is filled",
        body: "The request moves to filled once all units are committed and outstanding alerts are withdrawn. If a donor no-shows or is deferred at the hospital, the unit reopens and matching resumes.",
      },
      {
        title: "Eligibility is modelled, not self-declared",
        body: "Blood-group compatibility and donation-interval eligibility are computed by the system, so a donor is not alerted for a request they cannot fulfil.",
      },
    ],
    deepDive: {
      title: "Current status",
      body: [
        "The schema, matching rules and real-time layer are designed and partially implemented. The product is not finished, and it is listed here as in development rather than as a completed project.",
        "The testing stack follows from what the system risks: Testcontainers so PostGIS queries run against real PostGIS rather than a mock, and k6 so alert-wave behaviour is measured under concurrent accepts.",
      ],
      proof: "Status: in development. Architecture, data model and role matrix are documented in the repository.",
    },
    links: {
      github: "https://github.com/Vaibhav-Khanna001/LifeLine",
    },
    flagship: true,
  },
];

export type SecondaryProject = {
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  year: string;
  category: "Systems" | "Platform" | "Machine Learning" | "Fundamentals" | "Tooling";
  href?: string;
};

export const secondaryProjects: SecondaryProject[] = [
  {
    name: "InductL",
    tagline: "Contract-enforcing compiler",
    description:
      "A language for correctness-critical domains like fintech, where postconditions are part of the syntax. `ensure sender.balance >= 0` is statically checked against every code path, and the compiler halts with a Logic Violation on contradiction. Full pipeline in C++: Flex lexer, Bison parser, AST and a custom contract checker.",
    stack: ["C++", "Flex", "Bison", "Static analysis"],
    year: "2026",
    category: "Systems",
    href: "https://github.com/Vaibhav-Khanna001/InductL_Compiler",
  },
  {
    name: "CodeSphere",
    tagline: "Online judge with sandboxed execution",
    description:
      "Three services — React client, Express API and a code-execution microservice — behind one docker compose up. The API never runs user code itself; it posts to the compiler service, which executes C++, Python and Java in isolated containers and returns a verdict. Admin dashboard stores a reference solution per language so custom test cases get real expected output.",
    stack: ["React 19", "Express 5", "MongoDB", "Docker", "Nginx", "JWT"],
    year: "2026",
    category: "Platform",
    href: "https://github.com/Vaibhav-Khanna001/CodeSphere",
  },
  {
    name: "SDE Interview Prep Tracker",
    tagline: "138-topic syllabus dashboard",
    description:
      "A single-page tracker over 138 interview topics across 11 subjects and 40 sections, with progress at every level. Built on React 19 with the React Compiler enabled and TypeScript strict mode — a deliberate test bed for the compiler's auto-memoisation on a real component tree. Accessible by construction: every control is a real button, keyboard-navigable, and motion is reduced when the OS asks.",
    stack: ["React 19", "React Compiler", "TypeScript", "Vite 8"],
    year: "2026",
    category: "Tooling",
    href: "https://github.com/Vaibhav-Khanna001/SDE-DashBoard",
  },
  {
    name: "Credit Card Fraud Detection",
    tagline: "99.8% precision on 0.17% positives",
    description:
      "An ML pipeline over 284k+ transactions where fraud is 0.17% of the data — the case where accuracy is a meaningless metric. Hyperparameter-tuned XGBoost reaching 99.8% precision and 98.2% recall, with SMOTE class balancing improving fraud detection by 65%.",
    stack: ["Python", "XGBoost", "scikit-learn", "SMOTE"],
    year: "2025",
    category: "Machine Learning",
    href: "https://github.com/Vaibhav-Khanna001/Credit-Card-Payment-Fraud-Detection-Model",
  },
  {
    name: "Online Fraud Detection",
    tagline: "Supervised + unsupervised, two datasets",
    description:
      "Two independent models over separate datasets — one for credit card fraud, one for online payment fraud — combining supervised and unsupervised techniques to compare what each approach catches that the other misses.",
    stack: ["Python", "scikit-learn", "Jupyter"],
    year: "2025",
    category: "Machine Learning",
    href: "https://github.com/Vaibhav-Khanna001/Online-Fraud-Detection",
  },
  {
    name: "Parking Management System",
    tagline: "Low-level design exercise",
    description:
      "Vehicle types modelled with inheritance and polymorphism for per-type hourly billing, with file-persisted entry and exit logs. Written as an LLD exercise: the point was the object model and the extension path for a new vehicle type, not the feature list.",
    stack: ["C++", "OOP", "File I/O"],
    year: "2025",
    category: "Fundamentals",
    href: "https://github.com/Vaibhav-Khanna001/Parking-Management-System",
  },
];
