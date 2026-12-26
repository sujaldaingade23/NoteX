import mongoose from "mongoose";
import { GoogleGenAI } from "@google/genai";
import Note from "../models/Note.js";
import User from "../models/User.js";

const getAiClient = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in backend/.env");
  }
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
};

const ACTION_INSTRUCTIONS = {
  summarize: "Summarize this note clearly into concise bullet points.",
  rewrite: "Rewrite this note to be clearer and better structured while preserving its meaning.",
  grammar: "Fix grammar, spelling, and punctuation while keeping the original tone.",
};

const PLAN_DAILY_LIMITS = {
  free: 10,
  medium: 50,
  pro: Infinity,
};

const extractJsonObject = (text = "") => {
  const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
};

export const assistNote = async (req, res) => {
  try {
    const { noteId, action = "summarize", prompt = "" } = req.body;
    const cleanNoteId = typeof noteId === "string" ? noteId.trim() : "";

    if (!cleanNoteId) {
      return res.status(400).json({ message: "noteId is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(cleanNoteId)) {
      return res.status(400).json({ message: "Invalid noteId" });
    }

    const userId = req.user?._id || req.user?.id;
    const note = await Note.findOne({ _id: cleanNoteId, userId });

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    const today = new Date().toISOString().slice(0, 10);
    const userDoc = await User.findById(userId).select("plan aiRequestsCount aiUsageDate");
    const plan = userDoc?.plan || "free";
    const dailyLimit = PLAN_DAILY_LIMITS[plan] ?? PLAN_DAILY_LIMITS.free;
    const usedToday =
      userDoc?.aiUsageDate === today ? userDoc?.aiRequestsCount || 0 : 0;

    if (usedToday >= dailyLimit) {
      return res.status(429).json({
        message: `Daily AI limit reached (${dailyLimit}/${dailyLimit}) for your ${plan} plan.`,
      });
    }

    const instruction =
      action === "custom"
        ? prompt.trim() || "Improve this note."
        : ACTION_INSTRUCTIONS[action] || ACTION_INSTRUCTIONS.summarize;

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `${instruction}\n\nTitle: ${note.title}\nContent:\n${note.content}`,
    });

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      [
        {
          $set: {
            aiUsageDate: today,
            aiRequestsCount: {
              $cond: [
                { $eq: ["$aiUsageDate", today] },
                { $add: [{ $ifNull: ["$aiRequestsCount", 0] }, 1] },
                1,
              ],
            },
          },
        },
      ],
      { new: true, updatePipeline: true }
    );

    return res.status(200).json({
      action,
      result: response.text,
      aiRequestsCount: updatedUser?.aiRequestsCount ?? 0,
      aiUsageDate: updatedUser?.aiUsageDate ?? today,
    });
  } catch (error) {
    console.error("Error in assistNote:", error);
    return res.status(500).json({
      message: error.message || "Failed to generate AI response",
    });
  }
};

export const voiceAssistant = async (req, res) => {
  try {
    const { transcript } = req.body;
    const cleanText = typeof transcript === "string" ? transcript.trim() : "";

    if (!cleanText) {
      return res.status(400).json({ message: "transcript is required" });
    }

    const userId = req.user?._id || req.user?.id;
    const notes = await Note.find({ userId }).sort({ priority: -1, createdAt: -1 });

    const noteList = notes.map((n) => ({
      id: n._id.toString(),
      title: n.title,
      content: n.content.slice(0, 200),
      status: n.status,
      priority: n.priority,
      dueDate: n.dueDate,
    }));

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `You are NoteX Voice Assistant.
The user spoke: "${cleanText}"

User notes:
${JSON.stringify(noteList, null, 2)}

Respond ONLY with valid JSON:
{
  "intent": "complete_task" | "update_note" | "next_task" | "general",
  "noteId": "matching note id or null",
  "updates": {
    "title": "optional new title",
    "content": "optional new or appended content",
    "status": "todo" | "done" | null,
    "priority": "low" | "medium" | "high" | null
  },
  "reply": "Short 1-2 sentence response for text-to-speech"
}

Rules:
- Use "complete_task" when the user marks a task done/completed.
- Use "update_note" when the user asks to edit, rewrite, append to, rename, or change priority/status of an existing note.
- Use "next_task" when the user asks what to do next (prefer high-priority "todo" notes).
- Match noteId strictly from the provided list.`,
    });

    const parsed = extractJsonObject(response.text) || {
      intent: "general",
      noteId: null,
      updates: {},
      reply: response.text || "I heard you, but could not apply a note change.",
    };

    let updatedNote = null;
    const validId = parsed.noteId && mongoose.Types.ObjectId.isValid(parsed.noteId);

    if (validId && parsed.intent === "complete_task") {
      updatedNote = await Note.findOneAndUpdate(
        { _id: parsed.noteId, userId },
        { status: "done" },
        { new: true }
      );
    } else if (validId && parsed.intent === "update_note") {
      const updates = {};
      const rawUpdates = parsed.updates || {};
      if (typeof rawUpdates.title === "string" && rawUpdates.title.trim()) {
        updates.title = rawUpdates.title.trim();
      }
      if (typeof rawUpdates.content === "string" && rawUpdates.content.trim()) {
        updates.content = rawUpdates.content.trim();
      }
      if (rawUpdates.status === "todo" || rawUpdates.status === "done") {
        updates.status = rawUpdates.status;
      }
      if (["low", "medium", "high"].includes(rawUpdates.priority)) {
        updates.priority = rawUpdates.priority;
      }

      if (Object.keys(updates).length > 0) {
        updatedNote = await Note.findOneAndUpdate(
          { _id: parsed.noteId, userId },
          updates,
          { new: true, runValidators: true }
        );
      }
    }

    return res.status(200).json({
      intent: parsed.intent,
      reply: parsed.reply,
      updatedNote,
    });
  } catch (error) {
    console.error("Error in voiceAssistant:", error);
    return res.status(500).json({
      message: error.message || "Voice assistant failed",
    });
  }
};