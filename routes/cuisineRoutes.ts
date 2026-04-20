import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  res.send("Cuisine route");
});

export default router;
