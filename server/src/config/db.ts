import mongoose from "mongoose";

export const connectDB = async (): Promise<void> => {
  const mongoURI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/developer-productivity-hub";

  try {
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[MongoDB] Connected successfully: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error("[MongoDB] Connection error:", error);
    console.warn("[MongoDB] Running in offline / mock fallback mode for endpoints where DB is unreachable.");
  }
};
