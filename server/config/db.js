import mongoose from "mongoose";
import dns from "node:dns";

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing");
  }

  if (process.env.NODE_ENV === "development") {
    dns.setServers(["8.8.8.8", "8.8.4.4"]);
  }

  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: "pulse",
    serverSelectionTimeoutMS: 10000,
  });

  console.log("MongoDB connected successfully");
  console.log(`Database: ${mongoose.connection.name}`);
};

export default connectDB;