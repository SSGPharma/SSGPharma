import { cn } from "@/lib/utils";

/** Bordered panel for use inside `ContentPage variant="frame"`. */
export function ContentSection({
  children,
  className,
  padding = "md",
}: {
  children: React.ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
}) {
  const pad =
    padding === "none"
      ? ""
      : padding === "sm"
        ? "p-4 md:p-5"
        : padding === "lg"
          ? "p-7 md:p-9 lg:p-11"
          : "p-6 md:p-8 lg:p-10";

  return (
    <section className={cn("public-surface overflow-hidden", pad, className)}>
      {children}
    </section>
  );
}
