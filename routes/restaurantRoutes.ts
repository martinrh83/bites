import { Router } from "express";

const router = Router();

// Define routes for restaurant-related operations
router.get("/", (req, res) => {
  res.send("List of restaurants");
});

export default router;
