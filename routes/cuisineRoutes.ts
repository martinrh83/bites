import { Router } from "express";
import {
  getCuisines,
  getRestaurantsByCuisine,
} from "../controllers/cuisineController";

const router = Router();

router.get("/", getCuisines);
router.get("/:cuisine", getRestaurantsByCuisine);

export default router;
