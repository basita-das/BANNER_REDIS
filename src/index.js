import express from "express";
import Redis from "ioredis";

const app = express();
const PORT = 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// 1. Redis Client Setup
const redis = new Redis({
  host: "localhost",
  port: 6379,
});

// 2. Constant for the banner key
const BANNER_KEY = "app:banner"; // Using a namespaced key to avoid collisions

// 3. Routes

// POST: Set the banner message
app.post("/banner", async (req, res) => {
  try {
    const message = req.body.message || "Welcome to our website";
    await redis.set(BANNER_KEY, message);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to set banner" });
  }
});

// GET: Retrieve the banner message
app.get("/banner", async (req, res) => {
  try {
    const message = await redis.get(BANNER_KEY);
    res.json({ message: message || "No banner set" });
  } catch (error) {
    res.status(500).json({ error: "Failed to get banner" });
  }
});

// GET: Check if banner exists in the cache/redis [ cache hit or miss z]
app.get("/banner/exists", async (req, res) => {
  try {
    const exists = await redis.exists(BANNER_KEY);
    // Convert Redis result (1 or 0) to a boolean
    res.json({ exists: exists === 1 });
  } catch (error) {
    res.status(500).json({ error: "Failed to check existence" });
  }
});

// DELETE: Remove the banner
app.delete("/banner", async (req, res) => {
  try {
    await redis.del(BANNER_KEY);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete banner" });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
