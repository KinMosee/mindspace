import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
});

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// MongoDB Connection
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/mindful-connect";

mongoose
  .connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 30000,
    connectTimeoutMS: 30000,
  })
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Socket.io connection handling
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join-community", (communityId) => {
    socket.join(`community-${communityId}`);
  });

  socket.on("leave-community", (communityId) => {
    socket.leave(`community-${communityId}`);
  });

  socket.on("join-dm", (userId1, userId2) => {
    const roomId = [userId1, userId2].sort().join("-");
    socket.join(`dm-${roomId}`);
  });

  socket.on("send-community-message", (data) => {
    socket.to(`community-${data.communityId}`).emit("new-message", data);
  });

  socket.on("send-dm", (data) => {
    const roomId = [data.senderId, data.receiverId].sort().join("-");
    socket.to(`dm-${roomId}`).emit("new-dm", data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// Import Routes
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import therapistRoutes from "./routes/therapists.js";
import bookingRoutes from "./routes/bookings.js";
import communityRoutes from "./routes/communities.js";
import messageRoutes from "./routes/messages.js";
import chatbotRoutes from "./routes/chatbot.js";
import contentRoutes from "./routes/content.js";
import reviewRoutes from "./routes/reviews.js";
import notificationRoutes from "./routes/notifications.js";

// Use Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/therapists", therapistRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/communities", communityRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/chatbot", chatbotRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/notifications", notificationRoutes);

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export { io };
