import { useState } from "react";
import { SparklesIcon } from "lucide-react";
import { assistNote } from "../api/aiApi";

const AiAssistantPanel = ({ noteId, onApplyResult }) => {
  const [action, setAction] = useState("summarize");
  const [customPrompt, setCustomPrompt] = useState("");
  const [result, setResult] = useState("");
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRunAi = async () => {
    if (!noteId) {
      setError("Save or open a note first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await assistNote({
        noteId,
        action,
        prompt: customPrompt,
      });
      setResult(data.result || "");
      setUsage({
        count: data.aiRequestsCount,
        date: data.aiUsageDate,
      });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "AI request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card bg-base-100/95 border border-success/20 shadow-xl mt-6">
      <div className="card-body p-4 sm:p-8 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="card-title text-lg sm:text-xl flex items-center gap-2">
            <SparklesIcon className="size-5 text-success" />
            <span>AI Assistant</span>
          </h3>
          {usage && (
            <span className="text-xs text-base-content/70">
              {usage.date}: {usage.count} used
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <select
            className="select select-bordered w-full sm:w-auto"
            value={action}
            onChange={(e) => setAction(e.target.value)}
          >
            <option value="summarize">Summarize</option>
            <option value="rewrite">Rewrite</option>
            <option value="grammar">Fix Grammar</option>
            <option value="custom">Custom</option>
          </select>

          <button
            type="button"
            className="btn btn-success w-full sm:w-auto"
            onClick={handleRunAi}
            disabled={loading}
          >
            {loading ? "Thinking..." : "Run AI"}
          </button>
        </div>

        {action === "custom" && (
          <input
            type="text"
            placeholder="Enter custom instruction..."
            className="input input-bordered w-full"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
          />
        )}

        {error && <p className="text-error text-sm">{error}</p>}

        {result && (
          <div className="space-y-3">
            <pre className="whitespace-pre-wrap bg-base-200 p-4 rounded-lg text-sm leading-relaxed">
              {result}
            </pre>
            {onApplyResult && (
              <div className="card-actions justify-end">
                <button
                  type="button"
                  className="btn btn-outline btn-success btn-sm sm:btn-md"
                  onClick={() => onApplyResult(result)}
                >
                  Use in Note
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AiAssistantPanel;