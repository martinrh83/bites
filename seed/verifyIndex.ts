import redisClient, { connectRedis, disconnectRedis } from "../config/redis";
import { indexKey } from "../utils/keys";

async function verifyIndex() {
  try {
    await connectRedis();
    console.log("Connected to Redis");

    const indexInfo = await redisClient.ft.info(indexKey);
    console.log("\n=== Index Details ===");
    console.log(JSON.stringify(indexInfo, null, 2));

  } catch (error) {
    console.error("Error verifying index:", error);
    process.exit(1);
  } finally {
    await disconnectRedis();
  }
}

await verifyIndex();
process.exit(0);
