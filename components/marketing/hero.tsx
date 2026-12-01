import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Headset, Microscope, Truck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const heroImage = "/homepage-top.png";

const trustPoints = [
  { label: "Authentic\nsourcing", Icon: BadgeCheck },
  { label: "Responsive\nhuman support", Icon: Headset },
  { label: "Delivery across\nIndia", Icon: Truck },
  { label: "Specialty\nmedicine focus", Icon: Microscope },
];

function FeatureStrip() {
  return (
    <div className="border-b border-border/70 bg-secondary/60">
      <div className="mx-auto grid max-w-[1400px] grid-cols-2 px-4 py-4 sm:grid-cols-4 md:px-8 md:py-5">
        {trustPoints.map(({ label, Icon }, index) => (
          <div
            key={label}
            className={cn(
              "flex min-h-14 items-center justify-center gap-3 px-3 py-2 text-sm font-semibold text-foreground sm:justify-start md:px-6",
              index > 0 && "sm:border-l sm:border-border",
            )}
          >
            <Icon className="size-5 shrink-0 text-primary" strokeWidth={1.7} aria-hidden />
            <span className="whitespace-pre-line leading-snug">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <>
      <section className="relative isolate min-h-[560px] overflow-hidden bg-secondary md:min-h-[620px]">
        <Image
          src={heroImage}
          alt="SSG Pharma specialty medicines and temperature-aware delivery"
          fill
          preload
          sizes="100vw"
          className="object-cover object-[62%_50%]"
        />
        <div aria-hidden className="hero-scrim absolute inset-0" />
        <div
          aria-hidden
          className="hero-arc pointer-events-none absolute -left-40 top-10 size-[520px] rounded-full border border-primary/10 md:size-[720px]"
        />
        <div className="relative mx-auto flex min-h-[560px] max-w-[1400px] items-center px-4 py-16 sm:px-6 md:min-h-[620px] md:px-8">
          <div className="max-w-2xl">
            <h1 className="max-w-[13ch] text-4xl font-bold leading-[1.04] text-foreground sm:text-5xl md:text-6xl lg:text-[4.5rem]">
              Medicines your patients need,{" "}
              <span className="text-primary">without the runaround.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Oncology, diabetes, nephrology, and more — sourced carefully, stocked thoughtfully, and shipped with the urgency
              healthcare deserves.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/products" className={cn(buttonVariants({ size: "lg" }), "h-12 gap-3 rounded-full px-6 shadow-lg shadow-primary/20")}>
                Browse catalog
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href="/contact-us"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12 rounded-full border-primary/25 bg-white/65 px-6 text-primary")}
              >
                Contact us
              </Link>
            </div>
          </div>
        </div>
      </section>
      <FeatureStrip />
    </>
  );
}
