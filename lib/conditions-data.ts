import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

export const conditionCardSelect = {
  id: true,
  name: true,
  slug: true,
  shortDescription: true,
  imageUrl: true,
  sortOrder: true,
  _count: {
    select: { products: true },
  },
} as const;

export const getCachedConditions = unstable_cache(
  async () => prisma.condition.findMany({
    where: {
      isPublished: true,
      products: { some: { product: { isActive: true } } },
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: conditionCardSelect,
  }),
  ["published-condition-list"],
  { revalidate: 3600, tags: ["conditions", "products"] },
);

export const getCachedConditionPage = unstable_cache(
  async (slug: string) => {
    const condition = await prisma.condition.findFirst({
      where: { slug, isPublished: true },
      select: {
        id: true,
        name: true,
        slug: true,
        shortDescription: true,
        description: true,
        imageUrl: true,
        updatedAt: true,
        products: {
          where: { product: { isActive: true } },
          orderBy: [{ sortOrder: "asc" }, { product: { name: "asc" } }],
          select: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                salts: true,
                manufacturer: true,
                description: true,
                imageUrl1: true,
                imageUrl2: true,
                imageUrl3: true,
                pricePaise: true,
                priceSuffix: true,
                isActive: true,
                category: {
                  select: { id: true, name: true, slug: true },
                },
              },
            },
          },
        },
      },
    });

    if (!condition) return null;
    return {
      ...condition,
      products: condition.products.map(({ product }) => product),
    };
  },
  ["condition-page-data"],
  { revalidate: 3600, tags: ["conditions", "products"] },
);
