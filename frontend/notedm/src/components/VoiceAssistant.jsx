import { useEffect, useRef, useState } from "react";
import { MicIcon, MicOffIcon, LoaderIcon, RadioIcon } from "lucide-react";
import toast from "react-hot-toast";
import { sendVoiceCommand } from "../api/aiApi";

const WAKE_WORDS = ["hey notex", "notex", "hi notex"];

const VoiceAssistant = ({ onNoteUpdated }) => {
  const [handsFree, setHandsFree] = useState(false);
  const [awakeForCommand, setAwakeForCommand] = useState(false);
  const [listening, setListening] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [lastReply, setLastReply] = useState("");

  const recognitionRef = useRef(null);
  const restartTimerRef = useRef(null);
  const sessionIdRef = useRef(0);
  const handsFreeRef = useRef(false);
  const speakingRef = useRef(false);
  const processingRef = useRef(false);
  const modeRef = useRef("push"); // "wake" | "command" | "push"

  useEffect(() => {
    handsFreeRef.current = handsFree;
  }, [handsFree]);

  useEffect(() => {
    processingRef.current = processing;
  }, [processing]);

  const clearRestartTimer = () => {
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  };

  const stopRecognition = () => {
    sessionIdRef.current += 1;
    clearRestartTimer();
    const current = recognitionRef.current;
    recognitionRef.current = null;
    if (current) {
      current.onstart = null;
      current.onresult = null;
      current.onerror = null;
      current.onend = null;
      try {
        current.stop();
      } catch {
        // ignore already-stopped instance
      }
    }
    setListening(false);
  };

  const scheduleWakeRestart = (delay = 400) => {
    clearRestartTimer();
    if (!handsFreeRef.current || speakingRef.current || processingRef.current) return;
    restartTimerRef.current = setTimeout(() => {
      startRecognition("wake");
    }, delay);
  };

  const speak = (text, onDone) => {
    if (!("speechSynthesis" in window)) {
      onDone?.();
      return;
    }
    stopRecognition();
    window.speechSynthesis.cancel();
    speakingRef.current = true;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    const finish = () => {
      speakingRef.current = false;
      onDone?.();
    };
    utterance.onend = finish;
    utterance.onerror = finish;
    window.speechSynthesis.speak(utterance);
  };

  const startRecognition = (mode) => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Voice recognition requires Chrome or Edge.");
      return;
    }

    stopRecognition();
    modeRef.current = mode;
    const mySession = sessionIdRef.current;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = mode === "wake";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      if (mySession !== sessionIdRef.current) return;
      setListening(true);
    };

    recognition.onerror = (event) => {
      if (mySession !== sessionIdRef.current) return;
      setListening(false);

      if (event.error === "aborted") return;
      if (event.error === "no-speech") {
        if (mode === "wake" && handsFreeRef.current) {
          scheduleWakeRestart(500);
        } else if (mode === "command" && handsFreeRef.current) {
          setAwakeForCommand(false);
          scheduleWakeRestart(300);
        }
        return;
      }

      const messages = {
        "not-allowed": "Microphone permission blocked in browser settings.",
        "service-not-allowed": "Speech service blocked. Try Chrome or Edge.",
        "audio-capture": "No microphone found.",
        network: "Speech recognition network error.",
      };
      toast.error(messages[event.error] || `Voice error: ${event.error}`);
      setHandsFree(false);
      setAwakeForCommand(false);
    };

    recognition.onend = () => {
      if (mySession !== sessionIdRef.current) return;
      setListening(false);
      if (mode === "wake" && handsFreeRef.current && !speakingRef.current && !processingRef.current) {
        scheduleWakeRestart(400);
      }
    };

    recognition.onresult = async (event) => {
      if (mySession !== sessionIdRef.current) return;
      const result = event.results[event.results.length - 1];
      const transcript = result[0].transcript.trim();
      const lower = transcript.toLowerCase();

      let commandText = transcript;

      if (mode === "wake") {
        const matchedWake = WAKE_WORDS.find((w) => lower.includes(w));
        if (!matchedWake) return;

        commandText = transcript.replace(new RegExp(matchedWake, "i"), "").trim();
        if (!commandText) {
          setAwakeForCommand(true);
          speak("Yes?", () => {
            if (handsFreeRef.current) startRecognition("command");
          });
          return;
        }
      }

      setAwakeForCommand(false);
      setProcessing(true);
      stopRecognition();

      try {
        const data = await sendVoiceCommand(commandText);
        setLastReply(data.reply || "");

        if (data.updatedNote && onNoteUpdated) {
          onNoteUpdated(data.updatedNote);
          const label =
            data.intent === "complete_task" ? "Completed" : "Updated";
          toast.success(`${label}: ${data.updatedNote.title}`);
        }

        speak(data.reply || "Done.", () => {
          scheduleWakeRestart(350);
        });
      } catch (err) {
        toast.error(err.response?.data?.message || "Voice command failed");
        scheduleWakeRestart(500);
      } finally {
        setProcessing(false);
      }
    };

    try {
      recognition.start();
    } catch {
      scheduleWakeRestart(600);
    }
  };

  const toggleHandsFree = () => {
    if (handsFree) {
      setHandsFree(false);
      setAwakeForCommand(false);
      stopRecognition();
      return;
    }
    setHandsFree(true);
    toast.success('Say "Hey NoteX" followed by your command');
    startRecognition("wake");
  };

  const pushToTalk = () => {
    setHandsFree(false);
    setAwakeForCommand(true);
    startRecognition("push");
  };

  useEffect(() => {
    return () => {
      handsFreeRef.current = false;
      stopRecognition();
      window.speechSynthesis?.cancel();
    };
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {(handsFree || awakeForCommand) && (
        <span className="badge badge-success badge-sm gap-1 shadow">
          {awakeForCommand ? "Listening for command..." : 'Wake mode: "Hey NoteX"'}
        </span>
      )}

      {lastReply && (
        <div className="max-w-xs rounded-xl bg-base-100/95 border border-success/30 px-4 py-2.5 text-sm shadow-xl">
          {lastReply}
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleHandsFree}
          className={`btn btn-sm rounded-full shadow-lg ${
            handsFree ? "btn-warning" : "btn-neutral"
          }`}
          title="Toggle always-on wake word"
        >
          <RadioIcon className="size-4" />
          {handsFree ? "Wake On" : "Wake Off"}
        </button>

        <button
          type="button"
          onClick={pushToTalk}
          disabled={processing}
          className={`btn btn-circle btn-lg shadow-xl ${
            listening ? "btn-error animate-pulse" : "btn-success"
          }`}
          title="Push to talk once"
        >
          {processing ? (
            <LoaderIcon className="size-6 animate-spin" />
          ) : listening ? (
            <MicOffIcon className="size-6" />
          ) : (
            <MicIcon className="size-6" />
          )}
        </button>
      </div>
    </div>
  );
};

export default VoiceAssistant;