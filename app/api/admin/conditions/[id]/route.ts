import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminApi, requireAdminMutation } from "@/lib/require-admin";
import { mutationErrorResponse, parseJsonBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { conditionSchema } from "@/lib/validators/condition";

type RouteContext = { params: Promise<{ id: string }> };

function revalidateConditionPaths(slug?: string) {
  revalidateTag("conditions", "max");
  revalidateTag("products", "max");
  revalidatePath("/");
  revalidatePath("/conditions");
  revalidatePath("/products");
  revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/conditions/${slug}`);
}

export async function GET(_req: NextRequest, { params }: RouteContext) {
  const adminCheck = await requireAdminApi();
  if (adminCheck instanceof NextResponse) return adminCheck;
  const { id } = await params;
  const condition = await prisma.condition.findUnique({
    where: { id },
    include: {
      products: {
        select: { productId: true, sortOrder: true },
      },
      _count: { select: { products: true } },
    },
  });
  return condition
    ? NextResponse.json(condition)
    : NextResponse.json({ error: "Condition not found" }, { status: 404 });
}

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const adminCheck = await requireAdminMutation(req);
  if (adminCheck instanceof NextResponse) return adminCheck;
  const { id } = await params;

  try {
    const parsed = await parseJsonBody(req, conditionSchema.partial());
    if (!parsed.success) return parsed.response;
    const { productIds, ...data } = parsed.data;
    const existing = await prisma.condition.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Condition not found" }, { status: 404 });

    const condition = await prisma.$transaction(async (tx) => {
      await tx.condition.update({
        where: { id },
        data: {
          ...data,
          shortDescription: data.shortDescription === undefined ? undefined : data.shortDescription ?? null,
          description: data.description === undefined ? undefined : data.description ?? null,
          imageUrl: data.imageUrl === undefined ? undefined : data.imageUrl ?? null,
        },
      });
      if (productIds !== undefined) {
        await tx.conditionProduct.deleteMany({ where: { conditionId: id } });
        if (productIds.length) {
          await tx.conditionProduct.createMany({
            data: productIds.map((productId) => ({ conditionId: id, productId })),
          });
        }
      }
      return tx.condition.findUniqueOrThrow({
        where: { id },
        include: {
          products: { select: { productId: true, sortOrder: true } },
          _count: { select: { products: true } },
        },
      });
    });

    revalidateConditionPaths(existing.slug);
    revalidateConditionPaths(condition.slug);
    return NextResponse.json(condition);
  } catch (error) {
    console.error("Error updating condition:", error);
    return mutationErrorResponse(error, "Failed to update condition");
  }
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  const adminCheck = await requireAdminMutation(req);
  if (adminCheck instanceof NextResponse) return adminCheck;
  const { id } = await params;

  try {
    const existing = await prisma.condition.findUnique({ where: { id }, select: { slug: true } });
    if (!existing) return NextResponse.json({ error: "Condition not found" }, { status: 404 });
    await prisma.condition.delete({ where: { id } });
    revalidateConditionPaths(existing.slug);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting condition:", error);
    return mutationErrorResponse(error, "Failed to delete condition");
  }
}
