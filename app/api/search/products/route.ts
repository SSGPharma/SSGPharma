import { NextResponse } from "next/server";
import { internalServerError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { nameMatchTier } from "@/lib/search-ranking";

/**
 * Public product typeahead — no auth. Returns only active products and the
 * minimum fields needed to render a suggestion row and link to the product
 * page. SQLite `contains` (LIKE %q%) is case-insensitive for ASCII, which
 * matches the behaviour of the existing /products catalog search.
 */
const SUGGESTION_LIMIT = 8;
const MIN_QUERY_LENGTH = 2;

export async function GET(request: Request): Promise<Response> {
  const rawQuery = new URL(request.url).searchParams.get("q") ?? "";
  // Normalize: trim + collapse internal whitespace so "  paracetamol " works
  // and multi-word queries stay one term.
  const query = rawQuery.trim().replace(/\s+/g, " ").slice(0, 100);

  if (query.length < MIN_QUERY_LENGTH) {
    return NextResponse.json({ products: [] });
  }

  try {
    const candidates = await prisma.product.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: query } },
          { salts: { contains: query } },
          { manufacturer: { contains: query } },
          { category: { is: { name: { contains: query } } } },
        ],
      },
      // Fetch a slightly larger candidate set so ranking can reorder within the
      // result window; still capped to keep the payload small.
      take: SUGGESTION_LIMIT * 3,
      select: {
        id: true,
        slug: true,
        name: true,
        salts: true,
        manufacturer: true,
        dosage: true,
        pricePaise: true,
        priceSuffix: true,
        category: {
          select: {
            name: true,
          },
        },
      },
    });

    const ranked = candidates
      .map((product) => ({
        product,
        tier: nameMatchTier(product.name, query),
      }))
      .sort((a, b) => {
        if (a.tier !== b.tier) return a.tier - b.tier;
        return a.product.name.toLowerCase().localeCompare(b.product.name.toLowerCase());
      })
      .slice(0, SUGGESTION_LIMIT)
      .map((entry) => entry.product);

    return NextResponse.json({ products: ranked });
  } catch {
    return internalServerError();
  }
}
