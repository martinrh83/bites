import { Router } from "express";
import { validate } from "../middleware/validate";
import { RestaurantDetailsSchema, RestaurantSchema } from "../types/restaurant";
import {
  checkWeatherByLocation,
  createRestaurant,
  createRestaurantDetails,
  createReviewByRestaurant,
  deleteReviewByRestaurant,
  getRestaurant,
  getRestaurantDetails,
  getRestaurants,
  getReviewsByRestaurant,
  searchRestaurantByName,
} from "../controllers/restaurantController";
import { ReviewSchema } from "../types/review";

const router = Router();

// Define routes for restaurant-related operations
// 1. Root routes (no params)
router.get("/", getRestaurants);
router.post("/", validate(RestaurantSchema), createRestaurant);

// 2. Static/specific routes (literal paths)
router.get("/search", searchRestaurantByName);

// 3. Routes with specific parameter names and sub-paths
router.post(
  "/:restaurantId/reviews",
  validate(ReviewSchema),
  createReviewByRestaurant,
);
router.get("/:restaurantId/reviews", getReviewsByRestaurant);
router.delete("/:restaurantId/reviews/:reviewId", deleteReviewByRestaurant);

router.get("/:restaurantId/weather", checkWeatherByLocation);
router.get("/:restaurantId/details", getRestaurantDetails);
router.post(
  "/:restaurantId/details",
  validate(RestaurantDetailsSchema),
  createRestaurantDetails,
);

// 4. Generic parameter routes (catch-all - goes LAST)
router.get("/:id", getRestaurant);

export default router;
