import type { ReactNode } from "react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-5xl px-6 ${className}`}>{children}</div>;
}

export function PageHeader({
  eyebrow,
  title,
  lede,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
}) {
  return (
    <header className="border-b border-rule pt-32 pb-12 md:pt-40 md:pb-16">
      <Container>
        <p className="label">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl text-balance text-4xl leading-[1.05] md:text-6xl">{title}</h1>
        {lede && <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted">{lede}</p>}
      </Container>
    </header>
  );
}

export function Block({
  label,
  title,
  lede,
  children,
  bordered = true,
}: {
  label?: string;
  title?: string;
  lede?: string;
  children: ReactNode;
  bordered?: boolean;
}) {
  return (
    <section className={`py-16 md:py-20 ${bordered ? "border-b border-rule" : ""}`}>
      <Container>
        {(label || title) && (
          <div className="mb-10 max-w-2xl">
            {label && <p className="label">{label}</p>}
            {title && <h2 className="mt-3 text-balance text-3xl leading-tight md:text-4xl">{title}</h2>}
            {lede && <p className="mt-4 text-pretty leading-relaxed text-muted">{lede}</p>}
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}

export function Tag({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "pine" | "copper" }) {
  const tones = {
    default: "border-rule bg-paper-2/60 text-muted",
    pine: "border-pine/20 bg-pine-soft text-pine",
    copper: "border-copper/20 bg-copper-soft text-copper",
  };
  return (
    <span className={`inline-flex items-center rounded-sm border px-2 py-[3px] font-mono text-[11px] ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Status({ status }: { status: string }) {
  const map: Record<string, string> = {
    Live: "bg-pine",
    "In development": "bg-copper",
    Complete: "bg-faint",
  };
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted">
      <span className={`size-1.5 rounded-full ${map[status] ?? "bg-faint"}`} aria-hidden />
      {status}
    </span>
  );
}

export function CodeBlock({ caption, source }: { caption: string; source: string }) {
  return (
    <figure className="overflow-hidden rounded-sm border border-rule bg-ink">
      <figcaption className="border-b border-ink-soft px-4 py-2.5 font-mono text-[11px] tracking-wide text-faint">
        {caption}
      </figcaption>
      <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed text-paper-2">
        <code>{source}</code>
      </pre>
    </figure>
  );
}

export function Stats({ items, dark = false }: { items: readonly { value: string; label: string; detail?: string }[]; dark?: boolean }) {
  return (
    <dl className={`grid grid-cols-2 gap-px border border-rule bg-rule sm:grid-cols-4`}>
      {items.map((s) => (
        <div key={s.label} className={dark ? "bg-ink p-5" : "bg-card p-5"}>
          <dt className="sr-only">{s.label}</dt>
          <dd>
            <div className={`font-display text-3xl leading-none ${dark ? "text-paper" : "text-ink"}`}>{s.value}</div>
            <div className={`mt-2 text-xs font-medium ${dark ? "text-paper-2" : "text-ink-soft"}`}>{s.label}</div>
            {s.detail && <div className="mt-1 text-[11px] leading-snug text-faint">{s.detail}</div>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
