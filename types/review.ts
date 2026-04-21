import { z } from "zod";

export const ReviewSchema = z.object({
  review: z.string().min(1, { error: "Review is required" }),
  rating: z
    .number()
    .min(1, { error: "Rating must be at least 1" })
    .max(5, { error: "Rating cannot be more than 5" }),
});
export const CreateReviewParamsSchema = z.object({
  params: z.object({ restaurantId: z.string() }),
});
export type CreateReviewParams = z.infer<
  typeof CreateReviewParamsSchema
>["params"];

export const GetReviewParamsSchema = z.object({
  params: z.object({ restaurantId: z.string() }),
});
export const DeleteReviewParamsSchema = z.object({
  params: z.object({ restaurantId: z.string(), reviewId: z.string() }),
});

export type DeleteReviewParams = z.infer<
  typeof DeleteReviewParamsSchema
>["params"];

export type GetReviewParams = z.infer<typeof GetReviewParamsSchema>["params"];
export type Review = z.infer<typeof ReviewSchema>;
