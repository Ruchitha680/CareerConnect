import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  meta?: ReactNode;
  align?: "left" | "center";
}

export function PageHeader({
  eyebrow,
  title,
  description,
  meta,
  align = "center",
}: PageHeaderProps) {
  const centered = align === "center";

  return (
    <section className={centered ? "text-center" : ""}>
      <p className="text-sm font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">
        {eyebrow}
      </p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{title}</h1>
      {meta}
      {description ? (
        <p
          className={
            centered
              ? "mx-auto mt-4 max-w-2xl text-slate-600 dark:text-slate-300"
              : "mt-4 text-slate-600 dark:text-slate-300"
          }
        >
          {description}
        </p>
      ) : null}
    </section>
  );
}
