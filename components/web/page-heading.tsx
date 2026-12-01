import { cn } from "@/lib/utils";

type Props = {
  eyebrow: string;
  title: string;
  description?: string | null;
  className?: string;
};

export function PageHeading({ eyebrow, title, description, className }: Props) {
  return (
    <header className={cn("mx-auto w-full max-w-[1400px] px-4 py-12 sm:px-6 md:px-8 md:py-16", className)}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
      <h1 className="mt-3 max-w-4xl text-4xl font-bold leading-tight text-foreground md:text-5xl lg:text-6xl">
        {title}
      </h1>
      {description ? (
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">{description}</p>
      ) : null}
    </header>
  );
}
