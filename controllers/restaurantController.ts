import type { Request, Response } from "express";
import type { Restaurant, RestaurantDetails } from "../types/restaurant";
import { nanoid } from "nanoid";
import {
  cuisineKey,
  cuisinesKey,
  indexKey,
  restaurantCuisinesKeyById,
  restaurantDetailsKeyById,
  restaurantKeyById,
  restaurantsByRatingKey,
  reviewDetailsKeyById,
  reviewKeyById,
  weatherKeyById,
} from "../utils/keys";
import redisClient from "../config/redis";
import { BadRequestError, NotFoundError } from "../utils/error";
import type {
  CreateReviewParams,
  DeleteReviewParams,
  GetReviewParams,
  Review,
} from "../types/review";

export const getRestaurants = async (req: Request, res: Response) => {
  const { page = "1", limit = "10" } = req.query;
  const start = (Number(page) - 1) * Number(limit);
  const end = start + Number(limit) - 1;

  try {
    if (redisClient.isOpen) {
      const restaurantIds = await redisClient.zRange(
        restaurantsByRatingKey,
        start,
        end,
        { REV: true },
      );
      const restaurants = await Promise.all(
        restaurantIds.map((id) => redisClient.hGetAll(restaurantKeyById(id))),
      );
      res.status(200).json({ restaurants });
    }
  } catch (error) {
    throw new BadRequestError("Failed to retrieve restaurants");
  }
};
export const createRestaurant = async (req: Request, res: Response) => {
  const { name, location, cuisines } = req.body as Restaurant;
  const id = nanoid();
  const restaurantKey = restaurantKeyById(id);
  const hashData = { id, name, location };
  try {
    if (redisClient.isOpen) {
      await Promise.all([
        ...cuisines.map((cuisine) =>
          Promise.all([
            redisClient.sAdd(cuisinesKey, cuisine),
            redisClient.sAdd(cuisineKey(cuisine), id),
            redisClient.sAdd(restaurantCuisinesKeyById(id), cuisine),
          ]),
        ),
        redisClient.hSet(restaurantKey, hashData),
        redisClient.zAdd(restaurantsByRatingKey, { value: id, score: 0 }),
      ]);
    }
  } catch (error) {
    console.error("Failed to cache URL:", error);
  }
  res.status(201).json({ message: "Restaurant created", hashData });
};

export const getRestaurant = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  const { id } = req.params;
  const restaurantKey = restaurantKeyById(id);
  try {
    if (redisClient.isOpen) {
      const exists = await redisClient.exists(restaurantKey);
      if (!exists) {
        throw new NotFoundError("Restaurant not found");
      }
      const [viewCount, restaurantData, cuisines] = await Promise.all([
        redisClient.hIncrBy(restaurantKey, "viewCount", 1),
        redisClient.hGetAll(restaurantKey),
        redisClient.sMembers(restaurantCuisinesKeyById(id)),
      ]);
      res
        .status(200)
        .json({ viewCount, data: { ...restaurantData, cuisines } });
    }
  } catch (error) {
    console.error("Failed to retrieve restaurant:", error);
    throw new BadRequestError("Failed to retrieve restaurant data");
  }
};

export const createReviewByRestaurant = async (
  req: Request<CreateReviewParams>,
  res: Response,
) => {
  const { restaurantId } = req.params;
  /*  if (typeof restaurantId !== "string") {
    throw new BadRequestError("Invalid restaurantId");
  } */
  const data = req.body as Review;
  const reviewId = nanoid();
  const reviewKey = reviewKeyById(restaurantId);
  const reviewDetailsKey = reviewDetailsKeyById(reviewId);
  const reviewData = {
    id: reviewId,
    restaurantId,
    ...data,
    timeStamp: Date.now(),
  };
  try {
    if (redisClient.isOpen) {
      const [reviewCount, setResult, totalStars] = await Promise.all([
        redisClient.lPush(reviewKey, reviewId),
        redisClient.hSet(reviewDetailsKey, reviewData),
        redisClient.hIncrBy(
          restaurantKeyById(restaurantId),
          "totalStars",
          data.rating,
        ),
      ]);
      const averageRating = Number((totalStars / reviewCount).toFixed(1));
      await Promise.all([
        redisClient.zAdd(restaurantsByRatingKey, {
          value: restaurantId,
          score: averageRating,
        }),
        redisClient.hSet(
          restaurantKeyById(restaurantId),
          "avgStars",
          averageRating,
        ),
      ]);
    }
    res.status(201).json({ message: "Review created", data: reviewData });
  } catch (error) {
    console.error("Failed to create review:", error);
    throw new BadRequestError("Failed to create review");
  }
};

export const getReviewsByRestaurant = async (
  req: Request<GetReviewParams>,
  res: Response,
) => {
  const { restaurantId } = req.params;
  const { page = "1", limit = "10" } = req.query;
  const start = (Number(page) - 1) * Number(limit);
  const end = start + Number(limit) - 1;
  try {
    if (redisClient.isOpen) {
      const reviewKey = reviewKeyById(restaurantId);
      const reviewIds = await redisClient.lRange(reviewKey, start, end);
      console.log(reviewIds);
      const reviews = await Promise.all(
        reviewIds.map((reviewId) =>
          redisClient.hGetAll(reviewDetailsKeyById(reviewId)),
        ),
      );
      console.log(reviews);
      res.status(200).json({ data: reviews });
    }
  } catch (error) {
    throw new BadRequestError("Failed to retrieve reviews");
  }
};

export const deleteReviewByRestaurant = async (
  req: Request<DeleteReviewParams>,
  res: Response,
) => {
  const { restaurantId, reviewId } = req.params;
  try {
    if (redisClient.isOpen) {
      const reviewKey = reviewKeyById(restaurantId);
      const reviewDetailsKey = reviewDetailsKeyById(reviewId);
      const exists = await redisClient.exists(reviewDetailsKey);
      if (!exists) {
        throw new NotFoundError("Review not found");
      }
      await Promise.all([
        redisClient.lRem(reviewKey, 1, reviewId),
        redisClient.del(reviewDetailsKey),
      ]);
      res.status(200).json({ message: "Review deleted" });
    }
  } catch (error) {
    throw new BadRequestError("Failed to delete review");
  }
};

export const checkWeatherByLocation = async (
  req: Request<{ restaurantId: string }>,
  res: Response,
) => {
  const { restaurantId } = req.params;
  try {
    if (redisClient.isOpen) {
      const weatherKey = weatherKeyById(restaurantId);
      const cachedWeather = await redisClient.get(weatherKey);
      if (cachedWeather) {
        console.log("cache hit");
        return res.status(200).json({ data: JSON.parse(cachedWeather) });
      }
      const coords = await redisClient.hGet(
        restaurantKeyById(restaurantId),
        "location",
      );
      if (!coords) {
        throw new NotFoundError("Restaurant location not found");
      }
      const [lat, lon] = coords.split(",");
      console.log(lat, lon);
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${process.env.WEATHER_API_KEY}`,
      );
      console.log(response);
      if (!response.ok) {
        throw new BadRequestError("Failed to fetch weather data");
      }
      const weatherData = await response.json();
      await redisClient.set(weatherKey, JSON.stringify(weatherData), {
        EX: 60,
      });
      res.status(200).json({ data: weatherData });
    }
  } catch (error) {
    throw new BadRequestError("Failed to check weather");
  }
};

export const createRestaurantDetails = async (
  req: Request<{ restaurantId: string }>,
  res: Response,
) => {
  const { restaurantId } = req.params;
  const data = req.body as RestaurantDetails;
  if (redisClient.isOpen) {
    try {
      const restaurantDetailsKey = restaurantDetailsKeyById(restaurantId);
      await redisClient.json.set(restaurantDetailsKey, ".", data);
      res.json({ message: "Restaurant details created", data });
    } catch (error) {
      throw new BadRequestError("Failed to create restaurant details");
    }
  }
};

export const getRestaurantDetails = async (
  req: Request<{ restaurantId: string }>,
  res: Response,
) => {
  const { restaurantId } = req.params;
  if (redisClient.isOpen) {
    try {
      const restaurantDetailsKey = restaurantDetailsKeyById(restaurantId);
      const data = await redisClient.json.get(restaurantDetailsKey);
      res.json({ data });
    } catch (error) {
      throw new BadRequestError("Failed to retrieve restaurant details");
    }
  }
};

export const searchRestaurantByName = async (req: Request, res: Response) => {
  const { q } = req.query;
  try {
    const searchResults = await redisClient.ft.search(indexKey, `@name:${q}*`);
    res.status(200).json({ data: searchResults });
  } catch (error) {
    throw new BadRequestError("Failed to search restaurants");
  }
};
