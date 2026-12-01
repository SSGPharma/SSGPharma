import type { Metadata } from "next";
import Link from "next/link";
import { ManagedImage } from "@/components/web/managed-image";
import { getCachedConditions } from "@/lib/conditions-data";
import { marketingImages } from "@/lib/marketing-images";
import { getSiteUrl } from "@/lib/site-url";
import { PageHeading } from "@/components/web/page-heading";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Browse medicines by condition",
  description: "Explore SSG Pharma medicines grouped by condition and therapy area.",
  alternates: { canonical: `${getSiteUrl()}/conditions` },
};

export default async function ConditionsPage() {
  const conditions = await getCachedConditions();

  return (
    <div className="pb-8">
      <PageHeading
        eyebrow="Therapy areas"
        title="Browse medicines by condition"
        description="Find relevant medicines across specialty conditions and therapy areas."
      />

      <section className="mx-auto max-w-[1400px] px-4 pb-12 pt-2 md:px-6 md:pb-16">
        {conditions.length === 0 ? (
          <p className="public-surface border-dashed px-6 py-12 text-center text-muted-foreground">
            No condition listings are published yet.
          </p>
        ) : (
          <div className="flex flex-wrap justify-center gap-6">
            {conditions.map((condition) => (
              <Link
                key={condition.id}
                href={`/conditions/${condition.slug}`}
                className="public-surface group w-full max-w-[320px] overflow-hidden transition-all hover:-translate-y-1 hover:border-primary/35 hover:shadow-xl"
              >
                <div className="relative h-40 overflow-hidden bg-secondary/60 sm:h-44">
                  <ManagedImage
                    src={condition.imageUrl || marketingImages.catalog}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5">
                  <h2 className="text-lg font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
                    {condition.name}
                  </h2>
                  <p className="mt-2 text-sm font-medium text-muted-foreground">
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
