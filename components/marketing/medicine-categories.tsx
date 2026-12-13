"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { marketingImages } from "@/lib/marketing-images";
import type { PublicCategory } from "@/lib/catalog-data";
import { FadeIn } from "@/components/motion/fade-in";

interface MedicineCategoriesProps {
  categories: PublicCategory[];
}

function getStableImage(categoryName: string) {
  const images = [
    marketingImages.heroLab,
    marketingImages.consultation,
    marketingImages.warehouse,
    marketingImages.packaging,
    marketingImages.research,
    marketingImages.catalog,
  ];
  let hash = 0;
  for (let i = 0; i < categoryName.length; i++) {
    hash = (hash * 31 + categoryName.charCodeAt(i)) >>> 0;
  }
  return images[hash % images.length] ?? marketingImages.heroLab;
}

function CategoryCard({ category }: { category: PublicCategory }) {
  const imageSrc = getStableImage(category.name);

  return (
    <Link
      href={`/products?division=${category.slug}`}
      className="public-surface group flex h-full flex-col overflow-hidden transition-[transform,box-shadow] hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative aspect-[16/10] w-full shrink-0">
        <Image
          src={imageSrc}
          alt={category.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
        <span className="absolute bottom-3 left-4 text-xl font-bold text-foreground">
          {category.name}
        </span>
      </div>
      <p className="line-clamp-3 min-h-[4.5rem] p-4 text-sm leading-relaxed text-muted-foreground">
        {category.description ?? `Browse ${category.name.toLowerCase()} medicines from SSG Pharma — authentic products for hospitals and pharmacies.`}
      </p>
    </Link>
  );
}

export function MedicineCategories({ categories }: MedicineCategoriesProps) {
  const [expanded, setExpanded] = useState(false);
  const reduce = useReducedMotion();

  const displayCategories = expanded ? categories : categories.slice(0, 6);

  const handleToggle = () => {
    if (expanded) {
      // When collapsing, scroll smoothly back to the category section header if button would be offscreen
      const element = document.getElementById("medicine-categories-section");
      if (element) {
        const rect = element.getBoundingClientRect();
        // Only scroll if the top of the section is scrolled out of view above the viewport
        if (rect.top < 0) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }
    }
    setExpanded(!expanded);
  };

  return (
    <div id="medicine-categories-section">
      <FadeIn>
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Medicine Categories</h2>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          All <strong className="font-medium text-foreground">medicines</strong> are sourced from certified suppliers to ensure quality and safety.
         Choose from a variety of healthcare essentials backed by trusted pharmaceutical standards.
        </p>
      </FadeIn>

      <div
        id="medicine-categories-grid"
        className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {displayCategories.map((category, index) => (
          <FadeIn key={category.id} delay={index * 0.05}>
            <CategoryCard category={category} />
          </FadeIn>
        ))}
      </div>

      {categories.length > 6 && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={handleToggle}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors",
              expanded
                ? "bg-muted text-muted-foreground hover:bg-muted/80"
                : "bg-primary text-primary-foreground hover:bg-primary/80",
            )}
            aria-expanded={expanded}
            aria-controls="medicine-categories-grid"
          >
            {expanded ? (
              <>
                <ChevronUp className="size-4" aria-hidden="true" />
                Show Less
              </>
            ) : (
              <>
                View All
                <ChevronDown className="size-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}