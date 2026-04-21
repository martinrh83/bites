import type { Request, Response } from "express";
import redisClient from "../config/redis";
import { cuisineKey, cuisinesKey, restaurantKeyById } from "../utils/keys";
import { BadRequestError } from "../utils/error";

export const getCuisines = async (req: Request, res: Response) => {
  if (redisClient.isOpen) {
    try {
      const cuisines = await redisClient.sMembers(cuisinesKey);
      return res.status(200).json({ cuisines });
    } catch (error) {
      throw new BadRequestError("Failed to retrieve cuisines");
    }
  } else {
    throw new BadRequestError("Redis client is not connected");
  }
};

export const getRestaurantsByCuisine = async (
  req: Request<{ cuisine: string }>,
  res: Response,
) => {
  const { cuisine } = req.params;
  if (redisClient.isOpen) {
    try {
      const restaurantIds = await redisClient.sMembers(cuisineKey(cuisine));
      const restaurants = await Promise.all(
        restaurantIds.map((id) =>
          redisClient.hGet(restaurantKeyById(id), "name"),
        ),
      );
      return res.status(200).json({ restaurants });
    } catch (error) {
      throw new BadRequestError("Failed to retrieve restaurants for cuisine");
    }
  } else {
    throw new BadRequestError("Redis client is not connected");
  }
};
