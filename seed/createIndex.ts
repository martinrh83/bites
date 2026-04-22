import { SCHEMA_FIELD_TYPE } from "redis";
import redisClient, { connectRedis, disconnectRedis } from "../config/redis";
import { indexKey, getKeyName } from "../utils/keys";

async function createIndex() {
  try {
    // 1. Connect to Redis
    await connectRedis();
    console.log("Connected to Redis");

    // 2. Drop existing index (if any)
    try {
      await redisClient.ft.dropIndex(indexKey);
      console.log("Dropped existing index");
    } catch (error) {
      console.log("No existing index to delete");
    }

    // 3. Create the index
    await redisClient.ft.create(
      indexKey,
      {
        id: { type: SCHEMA_FIELD_TYPE.TEXT, AS: "id" },
        name: { type: SCHEMA_FIELD_TYPE.TEXT, AS: "name" },
        avgStars: {
          type: SCHEMA_FIELD_TYPE.NUMERIC,
          AS: "avgStars",
          SORTABLE: true,
        },
      },
      { ON: "HASH", PREFIX: getKeyName("restaurants") },
    );
    console.log(`Index '${indexKey}' created successfully`);

    // 4. Verify index was created
    const indexInfo = await redisClient.ft.info(indexKey);
    console.log("Index verification:");
    console.log(`  - Index info retrieved successfully`);
    console.log(`  - Index: ${indexKey}`);
    console.log("Index verified successfully ✓");

  } catch (error) {
    console.error("Error creating index:", error);
    process.exit(1);
  } finally {
    // 5. Clean disconnect
    await disconnectRedis();
  }
}

await createIndex();
process.exit(0);
