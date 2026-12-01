import type { Metadata } from "next";
import Link from "next/link";
import { ManagedImage } from "@/components/web/managed-image";
import { getCachedConditions } from "@/lib/conditions-data";
import { marketingImages } from "@/lib/marketing-images";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Browse medicines by condition",
  description: "Explore SSG Pharma medicines grouped by condition and therapy area.",
  alternates: { canonical: `${getSiteUrl()}/conditions` },
};

export default async function ConditionsPage() {
  const conditions = await getCachedConditions();

  return (
    <div>
      <section className="border-b border-border/60 bg-muted/20">
        <div className="mx-auto max-w-[1400px] px-4 py-12 md:px-6 md:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Therapy areas</p>
          <h1 className="mt-3 max-w-3xl font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight md:text-5xl">
            Browse medicines by condition
          </h1>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Find relevant medicines across specialty conditions and therapy areas.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-12 md:px-6 md:py-16">
        {conditions.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-muted-foreground">
            No condition listings are published yet.
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {conditions.map((condition) => (
              <Link
                key={condition.id}
                href={`/conditions/${condition.slug}`}
                className="group overflow-hidden rounded-2xl border border-border/80 bg-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg"
              >
                <div className="relative h-40 bg-muted/40">
                  <ManagedImage
                    src={condition.imageUrl || marketingImages.catalog}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-5">
                  <h2 className="text-lg font-semibold leading-tight group-hover:text-primary">{condition.name}</h2>
                  {condition.shortDescription ? (
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {condition.shortDescription}
                    </p>
                  ) : null}
                  <p className="mt-4 text-xs font-medium text-primary">
                    {condition._count.products} {condition._count.products === 1 ? "medicine" : "medicines"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
