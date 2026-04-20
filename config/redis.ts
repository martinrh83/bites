import { connect } from "node:http2";
import { createClient } from "redis";

const redisClient = createClient();

redisClient.on("connect", () => console.log("Connected to Redis"));
redisClient.on("ready", () => console.log("Redis client is ready"));
redisClient.on("error", (err) => console.error("Redis Client Error", err));

export async function connectRedis() {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
  return redisClient;
}

export async function disconnectRedis() {
  if (redisClient.isOpen) {
    await redisClient.quit();
    console.log("Redis disconnected");
  }
}

export default redisClient;
