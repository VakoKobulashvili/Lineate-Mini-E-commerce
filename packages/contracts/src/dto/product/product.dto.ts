import z from "zod";

export const moneySchema = z.number().nonnegative();

export const productSchema = z.object({
  id: z.uuidv7(),
  name: z.string().min(1).max(120),
  description: z.string().min(1).max(500),
  price: moneySchema,
  stock: z.number().int().nonnegative(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const productListSchema = z.array(productSchema);

export const productIdParamSchema = z.object({
  id: z.uuidv7(),
});

export type ProductDto = z.infer<typeof productSchema>;
export type ProductIdParamDto = z.infer<typeof productIdParamSchema>;
