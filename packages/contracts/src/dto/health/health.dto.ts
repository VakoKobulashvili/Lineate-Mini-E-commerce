import z from "zod";

export const healthSchema = z.object({
  status: z.literal("ok"),
});

export type HealthDto = z.infer<typeof healthSchema>;
