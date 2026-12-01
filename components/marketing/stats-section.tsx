"use client";

import { FadeIn } from "@/components/motion/fade-in";
import { StaggerItem, StaggerList } from "@/components/motion/stagger-list";
import { MapPin, PackageCheck, Pill, Truck } from "lucide-react";
import { productDivisions, serviceLines } from "@/lib/divisions";

type StatsSectionProps = {
  productCount: number;
};

export function StatsSection({ productCount }: StatsSectionProps) {
  const stats = [
    { icon: Pill, label: "Products in the catalogue", value: String(productCount) },
    { icon: PackageCheck, label: "Specialty divisions", value: String(productDivisions.length) },
    { icon: Truck, label: "Service lines", value: String(serviceLines.length) },
    { icon: MapPin, label: "Delivery area", value: "Across India" },
  ];

  return (
    <section className="w-full border-y border-border/40 bg-muted/15 py-12 md:py-16">
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        <FadeIn className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Our supply network
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
            A focused portfolio and service model for hospitals, distributors, and pharmacies.
          </p>
        </FadeIn>

        <StaggerList className="grid grid-cols-2 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <StaggerItem key={stat.label}>
                <div className="public-surface group h-full p-6 transition-all hover:-translate-y-0.5 hover:shadow-lg">
                  <div className="mb-3 inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" strokeWidth={1.7} aria-hidden />
                  </div>
                  <p className="text-2xl font-bold text-foreground md:text-3xl">{stat.value}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerList>
      </div>
    </section>
  );
}
