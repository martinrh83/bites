import express from "express";
import cuisineRoutes from "./routes/cuisineRoutes";
import restaurantRoutes from "./routes/restaurantRoutes";
import errorHandler from "./middleware/errorHandler";
import morgan from "morgan";

const app = express();
app.use(morgan("dev"));
app.use(express.json());

app.use("/cuisines", cuisineRoutes);
app.use("/restaurants", restaurantRoutes);

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

app.use(errorHandler);

export default app;
