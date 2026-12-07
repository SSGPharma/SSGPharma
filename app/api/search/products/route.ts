import { NextResponse } from "next/server";
import { internalServerError } from "@/lib/api";
import { prisma } from "@/lib/prisma";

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
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: query } },
          { salts: { contains: query } },
          { manufacturer: { contains: query } },
          { category: { is: { name: { contains: query } } } },
        ],
      },
      orderBy: [{ isActive: "desc" }, { name: "asc" }],
      take: SUGGESTION_LIMIT,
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

    return NextResponse.json({ products });
  } catch {
    return internalServerError();
  }
}
