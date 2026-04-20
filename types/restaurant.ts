import { z } from "zod";

export const RestaurantSchema = z.object({
  name: z.string().min(1, { error: "Name is required" }),
  location: z.string().min(1, { error: "Location is required" }),
  cuisines: z.array(
    z.string().min(1, { error: "At least one cuisine is required" }),
  ),
});

export const RestaurantDetailsSchema = z.object({
  links: z.array(
    z.object({
      name: z.string().min(1, { error: "Link name is required" }),
      url: z.string().url({ message: "Invalid URL format" }),
    }),
  ),
  contact: z.object({
    phone: z.string().min(1, { error: "Phone number is required" }),
    email: z.email({ message: "Invalid email format" }),
  }),
});

export type Restaurant = z.infer<typeof RestaurantSchema>;
export type RestaurantDetails = z.infer<typeof RestaurantDetailsSchema>;
