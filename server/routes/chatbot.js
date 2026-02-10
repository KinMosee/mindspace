import express from "express";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// AI Chat endpoint
router.post("/ai-chat", authenticateToken, async (req, res) => {
  try {
    const { messages } = req.body;

    // Simple mock response for now - in production, integrate with OpenAI or similar
    const lastMessage = messages[messages.length - 1];
    const userMessage = lastMessage?.content?.toLowerCase() || "";

    let response =
      "I'm here to help you with your mental wellness journey. How are you feeling today?";

    if (userMessage.includes("anxious") || userMessage.includes("anxiety")) {
      response =
        "I understand anxiety can be challenging. Let's try a breathing exercise together. Breathe in for 4 seconds, hold for 4, and exhale for 4. Would you like to talk more about what's causing your anxiety?";
    } else if (
      userMessage.includes("sad") ||
      userMessage.includes("depressed")
    ) {
      response =
        "I'm sorry you're feeling down. It's okay to not feel okay sometimes. Remember, seeking help is a sign of strength. Would you like to share what's on your mind?";
    } else if (
      userMessage.includes("stress") ||
      userMessage.includes("stressed")
    ) {
      response =
        "Stress can feel overwhelming. Let's take a moment to pause. What are some things causing you stress right now? Sometimes talking through them can help put things in perspective.";
    } else if (
      userMessage.includes("meditat") ||
      userMessage.includes("calm")
    ) {
      response =
        "Meditation can be a wonderful tool for finding peace. Would you like me to guide you through a quick meditation, or would you prefer some tips on starting a meditation practice?";
    } else if (
      userMessage.includes("sleep") ||
      userMessage.includes("insomnia")
    ) {
      response =
        "Sleep is so important for mental health. Let's work on improving your rest. Have you tried establishing a bedtime routine? Avoiding screens before bed, and keeping your bedroom cool and dark?";
    } else if (userMessage.includes("hello") || userMessage.includes("hi")) {
      response =
        "Hello! Welcome to MindSpace. I'm here to support you on your wellness journey. How can I help you today?";
    }

    res.json({
      response,
      role: "assistant",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
