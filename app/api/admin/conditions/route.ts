import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminApi, requireAdminMutation } from "@/lib/require-admin";
import { mutationErrorResponse, parseJsonBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { conditionSchema } from "@/lib/validators/condition";

function revalidateConditionPaths(slug?: string) {
  revalidateTag("conditions", "max");
  revalidateTag("products", "max");
  revalidatePath("/");
  revalidatePath("/conditions");
  revalidatePath("/products");
  revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/conditions/${slug}`);
}

export async function GET() {
  const adminCheck = await requireAdminApi();
  if (adminCheck instanceof NextResponse) return adminCheck;

  const conditions = await prisma.condition.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { products: true } },
    },
  });
  return NextResponse.json(conditions);
}

export async function POST(req: NextRequest) {
  const adminCheck = await requireAdminMutation(req);
  if (adminCheck instanceof NextResponse) return adminCheck;

  try {
    const parsed = await parseJsonBody(req, conditionSchema);
    if (!parsed.success) return parsed.response;
    const { productIds = [], ...data } = parsed.data;

    const condition = await prisma.$transaction(async (tx) => {
      const created = await tx.condition.create({
        data: {
          name: data.name,
          slug: data.slug,
          shortDescription: data.shortDescription ?? null,
          description: data.description ?? null,
          imageUrl: data.imageUrl ?? null,
          sortOrder: data.sortOrder ?? 0,
          isPublished: data.isPublished ?? true,
        },
      });
      if (productIds.length) {
        await tx.conditionProduct.createMany({
          data: productIds.map((productId) => ({ conditionId: created.id, productId })),
        });
      }
      return tx.condition.findUniqueOrThrow({
        where: { id: created.id },
        include: { _count: { select: { products: true } } },
      });
    });

    revalidateConditionPaths(condition.slug);
    return NextResponse.json(condition, { status: 201 });
  } catch (error) {
    console.error("Error creating condition:", error);
    return mutationErrorResponse(error, "Failed to create condition");
  }
}
