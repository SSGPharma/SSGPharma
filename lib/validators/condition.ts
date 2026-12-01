import { z } from "zod";

const imageReferenceSchema = z.string().trim().min(1).max(10000000).optional().nullable();

export const conditionSchema = z.object({
  name: z.string().trim().min(1, "Condition name is required").max(160),
  slug: z.string().trim().min(1, "Slug is required").max(180),
  shortDescription: z.string().trim().max(500).optional().nullable(),
  description: z.string().trim().max(12000).optional().nullable(),
  imageUrl: imageReferenceSchema,
  sortOrder: z.number().int().min(0).optional(),
  isPublished: z.boolean().optional(),
  productIds: z.array(z.string()).optional(),
});
