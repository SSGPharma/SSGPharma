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
      <section className="border-b border-border/60 bg-secondary/35">
        <div className="mx-auto grid max-w-[1400px] items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:px-8 md:py-14">
          <div className="py-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Therapy area</p>
            <h1 className="mt-3 max-w-4xl text-4xl font-bold leading-tight md:text-5xl lg:text-6xl">{condition.name}</h1>
            {(condition.shortDescription || condition.description) ? (
              <p className="mt-5 max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">
                {condition.shortDescription || condition.description}
              </p>
            ) : null}
            <Link href="/quote" className="mt-7 inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90">
              Request a quote
            </Link>
          </div>
          <div className="public-surface relative aspect-[16/10] overflow-hidden">
            <ManagedImage
              src={condition.imageUrl || marketingImages.catalog}
              alt={`${condition.name} therapy area`}
              fill
              sizes="(max-width: 768px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-10 md:px-6 md:py-14">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-bold">
            Medicines <span className="text-muted-foreground">({condition.products.length})</span>
          </h2>
          <Link href="/contact-us" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
            Contact our team <span aria-hidden>→</span>
          </Link>
        </div>

        {condition.products.length === 0 ? (
          <p className="public-surface border-dashed px-6 py-12 text-center text-muted-foreground">
            No medicines are assigned to this condition yet.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {condition.products.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="public-surface group overflow-hidden transition-all hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-lg"
              >
                <div className="relative h-48 bg-secondary/40">
                  <ManagedImage
                    src={product.imageUrl1 || product.imageUrl2 || product.imageUrl3 || marketingImages.catalog}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-contain p-4 transition-transform duration-300 group-hover:scale-[1.03]"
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
