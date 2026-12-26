import api from "../lib/axios";

export async function assistNote({ noteId, action = "summarize", prompt = "" }) {
  const { data } = await api.post("/ai/assist", {
    noteId,
    action,
    prompt,
  });
  return data;
}

export async function sendVoiceCommand(transcript) {
  const { data } = await api.post("/ai/voice", { transcript });
  return data;
}