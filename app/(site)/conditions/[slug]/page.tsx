import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ManagedImage } from "@/components/web/managed-image";
import { getCachedConditionPage } from "@/lib/conditions-data";
import { formatInrFromPaise } from "@/lib/money";
import { marketingImages } from "@/lib/marketing-images";
import { getSiteUrl } from "@/lib/site-url";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const condition = await getCachedConditionPage(slug);
  if (!condition) return {};
  const description = condition.shortDescription || condition.description || `Browse medicines for ${condition.name}.`;
  const url = `${getSiteUrl()}/conditions/${condition.slug}`;
  return {
    title: `${condition.name} medicines`,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${condition.name} medicines | SSG Pharma`,
      description,
      url,
      type: "website",
    },
  };
}

export default async function ConditionDetailPage({ params }: Props) {
  const { slug } = await params;
  const condition = await getCachedConditionPage(slug);
  if (!condition) notFound();

  return (
    <div>
      <section className="border-b border-border/60 bg-muted/20">
        <div className="mx-auto max-w-[1400px] px-4 py-12 md:px-6 md:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Condition</p>
          <h1 className="mt-3 max-w-4xl font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight md:text-5xl">
            {condition.name}
          </h1>
          {(condition.shortDescription || condition.description) ? (
            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground">
              {condition.shortDescription || condition.description}
            </p>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-10 md:px-6 md:py-14">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-semibold">
            Medicines <span className="text-muted-foreground">({condition.products.length})</span>
          </h2>
          <Link href="/contact-us" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
            Request a quote
          </Link>
        </div>

        {condition.products.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-muted-foreground">
            No medicines are assigned to this condition yet.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {condition.products.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="group overflow-hidden rounded-2xl border border-border/80 bg-card transition-all hover:border-primary/40 hover:shadow-lg"
              >
                <div className="relative h-44 bg-muted/30">
                  <ManagedImage
                    src={product.imageUrl1 || product.imageUrl2 || product.imageUrl3 || marketingImages.catalog}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-contain p-3"
                  />
                </div>
                <div className="p-4">
                  <h3 className="line-clamp-2 font-semibold leading-tight group-hover:text-primary">{product.name}</h3>
                  {product.salts ? <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{product.salts}</p> : null}
                  {product.manufacturer ? <p className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">{product.manufacturer}</p> : null}
                  <p className="mt-4 font-semibold">
                    {formatInrFromPaise(product.pricePaise)}{product.priceSuffix ? ` ${product.priceSuffix}` : ""}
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
