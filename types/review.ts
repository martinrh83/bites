import { z } from "zod";

export const ReviewSchema = z.object({
  review: z.string().min(1, { error: "Review is required" }),
  rating: z
    .number()
    .min(1, { error: "Rating must be at least 1" })
    .max(5, { error: "Rating cannot be more than 5" }),
});

export type Review = z.infer<typeof ReviewSchema>;
