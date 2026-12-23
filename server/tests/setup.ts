import { beforeAll, afterAll, afterEach } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let mongoServer: MongoMemoryServer;

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "hireflow-test-secret-not-for-production";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/hireflow_test";
process.env.CLIENT_URL = "http://localhost:3000";
process.env.REFRESH_TOKEN_SECRET = "hireflow-refresh-test-secret-not-for-production";

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();

  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  const collections = mongoose.connection.collections;

  for (const collection of Object.values(collections)) {
    await collection.deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();

  if (mongoServer) {
    await mongoServer.stop();
  }
});