"use client";

import Link from "next/link";
import { ProductSearch } from "@/components/marketing/product-search";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function HomepageSearchSection() {
  return (
    <section className="w-full border-y border-border/50 bg-secondary/30 py-12 md:py-16">
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Find your medicine
          </h2>
          <p className="mt-3 text-muted-foreground">Search by name, composition, or manufacturer</p>
        </div>

        <div className="public-surface relative mx-auto max-w-3xl p-3 sm:p-4">
          <ProductSearch
            onFilter={() => {}}
            placeholder="Search medicines by name, composition, dosage..."
          />
        </div>

        {/* Browse All Link */}
        <div className="mt-8 text-center">
          <Link href="/products" className={cn(buttonVariants({ variant: "outline" }), "rounded-full px-5")}>
            Browse all products →
          </Link>
        </div>
      </div>
    </section>
  );
}
