import express from "express";
import Booking from "../models/Booking.js";
import Notification from "../models/Notification.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Get all bookings
router.get("/", authenticateToken, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("userId", "email fullName avatarUrl")
      .populate({
        path: "therapistId",
        populate: {
          path: "userId",
          select: "email fullName avatarUrl",
        },
      });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user bookings
router.get("/user/:userId", authenticateToken, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.params.userId })
      .populate("userId", "email fullName avatarUrl")
      .populate("therapistId")
      .sort({ scheduledAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get therapist bookings
router.get("/therapist/:therapistId", authenticateToken, async (req, res) => {
  try {
    const bookings = await Booking.find({ therapistId: req.params.therapistId })
      .populate("userId", "email fullName avatarUrl")
      .populate("therapistId")
      .sort({ scheduledAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get booking by ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("userId", "email fullName avatarUrl")
      .populate("therapistId");
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create booking
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { therapistId, scheduledAt, durationMinutes, notes } = req.body;

    const booking = new Booking({
      userId: req.user.id,
      therapistId,
      scheduledAt,
      durationMinutes: durationMinutes || 60,
      notes,
      status: "pending",
    });

    await booking.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate("userId", "email fullName avatarUrl")
      .populate("therapistId");

    res.status(201).json(populatedBooking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update booking status
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status, notes, updatedAt: new Date() },
      { new: true },
    )
      .populate("userId", "email fullName avatarUrl")
      .populate("therapistId");
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Accept/Reject booking (therapist only)
router.put("/:id/respond", authenticateToken, async (req, res) => {
  try {
    const { action } = req.body; // "accept" or "reject"

    const booking = await Booking.findById(req.params.id)
      .populate("userId", "email fullName")
      .populate("therapistId");

    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    // Verify the therapist owns this booking
    const therapistUserId =
      typeof booking.therapistId === "object"
        ? booking.therapistId.userId
        : booking.therapistId;

    if (
      therapistUserId.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ error: "Not authorized to respond to this booking" });
    }

    // Update status
    const newStatus = action === "accept" ? "confirmed" : "rejected";
    booking.status = newStatus;
    booking.updatedAt = new Date();
    await booking.save();

    // Create notification for the client
    const clientUserId =
      typeof booking.userId === "object" ? booking.userId._id : booking.userId;

    const therapistName =
      typeof booking.therapistId === "object"
        ? booking.therapistId.fullName || "The therapist"
        : "The therapist";

    if (action === "accept") {
      const notification = new Notification({
        userId: clientUserId,
        type: "booking_confirmed",
        title: "Booking Confirmed!",
        message: `${therapistName} has accepted your booking request for ${new Date(booking.scheduledAt).toLocaleDateString()}.`,
        relatedId: booking._id,
      });
      await notification.save();
    } else {
      const notification = new Notification({
        userId: clientUserId,
        type: "booking_rejected",
        title: "Booking Declined",
        message: `${therapistName} has declined your booking request. Please try booking with another therapist.`,
        relatedId: booking._id,
      });
      await notification.save();
    }

    const updatedBooking = await Booking.findById(booking._id)
      .populate("userId", "email fullName avatarUrl")
      .populate("therapistId");

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cancel booking
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }
    res.json({ message: "Booking cancelled successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
