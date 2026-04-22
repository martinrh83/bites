import { Router } from "express";
import { validate } from "../middleware/validate";
import { RestaurantSchema } from "../types/restaurant";
import {
  checkWeatherByLocation,
  createRestaurant,
  createReviewByRestaurant,
  deleteReviewByRestaurant,
  getRestaurant,
  getRestaurants,
  getReviewsByRestaurant,
} from "../controllers/restaurantController";
import { ReviewSchema } from "../types/review";

const router = Router();

// Define routes for restaurant-related operations
router.get("/", getRestaurants);
router.post(
  "/:restaurantId/reviews",
  validate(ReviewSchema),
  createReviewByRestaurant,
);
router.get("/:restaurantId/reviews", getReviewsByRestaurant);
router.delete("/:restaurantId/reviews/:reviewId", deleteReviewByRestaurant);
router.get("/:id", getRestaurant);
router.get("/:restaurantId/weather", checkWeatherByLocation);
router.post("/", validate(RestaurantSchema), createRestaurant);

export default router;
