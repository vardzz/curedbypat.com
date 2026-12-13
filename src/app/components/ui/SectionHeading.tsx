type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  id?: string;
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  id,
  className = "",
}: SectionHeadingProps) {
  const alignment = align === "center" ? "mx-auto text-center" : "text-left";

  return (
    <div className={`max-w-2xl ${alignment} ${className}`}>
      {eyebrow ? (
        <p className="text-ink-muted mb-2 text-xs font-semibold tracking-[0.14em] uppercase">
          {eyebrow}
        </p>
      ) : null}
      <h2
        id={id}
        className="text-ink font-serif text-3xl leading-[1.15] font-semibold tracking-[-0.015em] sm:text-4xl"
      >
        {title}
      </h2>
      {subtitle ? (
        <p className="text-ink-muted mt-3 text-base leading-relaxed">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
