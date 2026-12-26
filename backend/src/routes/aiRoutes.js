import express from "express";
import { requireAuth } from "../middleware/auth.js";
import { assistNote, voiceAssistant } from "../controllers/aiController.js";

const router = express.Router();

router.post("/assist", requireAuth, assistNote);
router.post("/voice", requireAuth, voiceAssistant);

export default router;