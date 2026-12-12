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
      className="public-surface group block overflow-hidden transition-[transform,box-shadow] hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative aspect-[16/10] w-full">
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
      <p className="p-4 text-sm leading-relaxed text-muted-foreground">
        {category.description ?? `Browse ${category.name.toLowerCase()} medicines from SSG Pharma — authentic products for hospitals and pharmacies.`}
      </p>
    </Link>
  );
}

export function MedicineCategories({ categories }: MedicineCategoriesProps) {
  const [expanded, setExpanded] = useState(false);
  const reduce = useReducedMotion();

  // Initial display: 6 categories. When expanded, show all.
  const displayCategories = expanded ? categories : categories.slice(0, 6);

  return (
    <div>
      <FadeIn>
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Medicine Categories</h2>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          All <strong className="font-medium text-foreground">medicines</strong> are sourced from certified suppliers to ensure quality and safety.
         Choose from a variety of healthcare essentials backed by trusted pharmaceutical standards.
        </p>
      </FadeIn>

      <AnimatePresence mode="wait">
        <motion.div
          key={expanded ? "expanded" : "collapsed"}
          layout
          initial={reduce ? { opacity: 1, height: "auto" } : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={reduce ? { opacity: 1, height: "auto" } : { opacity: 0, height: 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.4, ease: "easeInOut" }}
          id="medicine-categories-grid"
          className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {displayCategories.map((category, index) => (
            <FadeIn key={category.id} delay={index * 0.05}>
              <CategoryCard category={category} />
            </FadeIn>
          ))}
        </motion.div>
      </AnimatePresence>

      {categories.length > 6 && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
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