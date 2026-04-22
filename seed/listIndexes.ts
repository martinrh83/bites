import redisClient, { connectRedis, disconnectRedis } from "../config/redis";

async function listIndexes() {
  try {
    await connectRedis();
    console.log("Connected to Redis");

    // List all indexes
    const indexes = await redisClient.sendCommand(['FT._LIST']);
    console.log("\n=== All Redis Search Indexes ===");
    console.log(indexes);

    // Check if we can scan for keys
    console.log("\n=== Sample Restaurant Keys ===");
    const keys = await redisClient.keys("bites:restaurants:*");
    console.log(`Found ${keys.length} restaurant keys:`);
    keys.slice(0, 5).forEach(key => console.log(`  - ${key}`));

    // Try a simple search
    console.log("\n=== Test Search Query ===");
    const searchResults = await redisClient.ft.search("bites:idx:restaurants", "*", {
      LIMIT: { from: 0, size: 3 }
    });
    console.log("Search results:");
    console.log(JSON.stringify(searchResults, null, 2));

  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  } finally {
    await disconnectRedis();
  }
}

await listIndexes();
process.exit(0);
