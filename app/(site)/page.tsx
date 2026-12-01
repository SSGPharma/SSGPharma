import { PartnerCta } from "@/components/marketing/partner-cta";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Hero } from "@/components/marketing/hero";
import { HomepageSearchSection } from "@/components/marketing/homepage-search";
import { StatsSection } from "@/components/marketing/stats-section";
import { TestimonialsSection } from "@/components/marketing/testimonials";
import { FadeIn } from "@/components/motion/fade-in";
import { StaggerItem, StaggerList } from "@/components/motion/stagger-list";
import { productDivisions } from "@/lib/divisions";
import { getCachedHomepageProducts } from "@/lib/catalog-data";
import { getCachedConditions } from "@/lib/conditions-data";

const pillars = [
  {
    title: "Nationwide reach",
    body: "Reliable dispatch across India so your ward does not stall on a single SKU.",
  },
  {
    title: "Quality first",
    body: "Cold-chain aware handling where it matters, paperwork you can file with confidence.",
  },
  {
    title: "Specialty focus",
    body: "Hard-to-find molecules and chronic-care lines, not just fast-moving boxes.",
  },
  {
    title: "Human support",
    body: "You reach a person who understands formularies, not a ticket black hole.",
  },
];

export const revalidate = 3600;

export default async function HomePage() {
  // Forces dynamic (per-request) rendering instead of build-time static
  // prerendering — see the identical fix/comment on the molecules list page
  // for why: Render's persistent disk (the SQLite file) isn't mounted during
  // `next build`, so a build-time query here would silently bake in an empty
  // product showcase until a real runtime request triggers revalidation.
  await connection();
  const { products, productCount } = await getCachedHomepageProducts().catch((error) => {
    console.error("Failed to load homepage products", error);
    return { products: [], productCount: 0 };
  });
  const conditions = await getCachedConditions().catch(() => []);

  return (
    <>
      <Hero />

      <StatsSection productCount={productCount} />

      <HomepageSearchSection products={products} />

      <section className="w-full border-b border-border/40 bg-background py-16 md:py-24">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-4 md:grid-cols-2 md:items-center md:gap-16 md:px-8">
          <FadeIn>
            <h2 className="font-[family-name:var(--font-display)] text-3xl tracking-tight md:text-4xl lg:text-5xl">
              Built for hospitals, distributors, and serious pharmacies
            </h2>
            <p className="mt-5 text-lg text-muted-foreground leading-relaxed">
              We are not trying to be the loudest name online — we are trying to be the supplier you message when the patient
              is already on the bed and the clock is ticking.
            </p>
          </FadeIn>
          <div className="relative aspect-[1691/930] w-full overflow-hidden rounded-2xl border border-border shadow-lg">
            <Image
              src="/homepage-mid.png"
              alt="Healthcare procurement and pharmacy coordination"
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      <section className="w-full bg-muted/25 py-16 md:py-24">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8">
          <StaggerList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((p) => (
              <StaggerItem key={p.title}>
                <div className="h-full rounded-2xl border border-border/80 bg-card/80 p-5 shadow-xs backdrop-blur-sm transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-md">
                  <h3 className="font-medium text-foreground">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerList>
        </div>
      </section>

      <section className="w-full py-16 md:py-20">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Browse by condition</p>
              <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl tracking-tight md:text-4xl">
                Find medicines for your therapy area
              </h2>
            </div>
            <Link href="/conditions" className="hidden text-sm font-semibold text-primary hover:underline sm:block">
              View all conditions →
            </Link>
          </div>
          {conditions.length > 0 ? (
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {conditions.slice(0, 12).map((condition) => (
                <Link
                  key={condition.id}
                  href={`/conditions/${condition.slug}`}
                  className="rounded-2xl border border-border/80 bg-card px-4 py-5 text-center text-sm font-semibold shadow-xs transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  {condition.name}
                </Link>
              ))}
            </div>
          ) : null}
          <Link href="/conditions" className="mt-6 block text-sm font-semibold text-primary hover:underline sm:hidden">
            View all conditions →
          </Link>
        </div>
      </section>

      <section className="w-full py-16 md:py-24">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8">
          <FadeIn>
            <h2 className="font-[family-name:var(--font-display)] text-3xl tracking-tight md:text-4xl">Medicine Categories</h2>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
              All <strong className="font-medium text-foreground">medicines</strong> are sourced from certified suppliers to ensure quality and safety.
             Choose from a variety of healthcare essentials backed by trusted pharmaceutical standards.
            </p>
          </FadeIn>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {productDivisions.map((d, i) => (
              <FadeIn key={d.slug} delay={i * 0.05}>
                <Link
                  href={`/divisions/${d.slug}`}
                  className="group block overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-[transform,box-shadow] hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative aspect-[16/10] w-full">
                    <Image
                      src={d.imageSrc}
                      alt={d.imageAlt}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
                    <span className="absolute bottom-3 left-4 font-[family-name:var(--font-display)] text-xl text-foreground">
                      {d.title}
                    </span>
                  </div>
                  <p className="p-4 text-sm leading-relaxed text-muted-foreground">{d.blurb}</p>
                </Link>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <TestimonialsSection />

      <PartnerCta />

    </>
  );
}
