import { Link } from "react-router-dom";
import { CheckCircle2Icon, CircleIcon, PenSquareIcon, Trash2Icon } from "lucide-react";
import toast from "react-hot-toast";
import { motion } from "motion/react";
import api from "../lib/axios";
import { formatDate } from "../lib/utils";

const PRIORITY_STYLES = {
  high: "badge-error",
  medium: "badge-warning",
  low: "badge-success",
};

const Notecard = ({ note, setNotes }) => {
  const isDone = note.status === "done";

  const handleDelete = async (e, id) => {
    e.preventDefault();
    if (!window.confirm("Are you sure you want to delete this note?")) return;

    try {
      await api.delete(`/notes/${id}`);
      setNotes((prev) => prev.filter((n) => n._id !== id));
      toast.success("Note deleted successfully");
    } catch (error) {
      console.log("Error in handleDelete", error);
      toast.error("Failed to delete note");
    }
  };

  const handleToggleStatus = async (e) => {
    e.preventDefault();
    const nextStatus = isDone ? "todo" : "done";

    try {
      const res = await api.put(`/notes/${note._id}`, {
        status: nextStatus,
      });
      const updated = res.data?.note || res.data || { ...note, status: nextStatus };

      setNotes((prev) =>
        prev.map((n) => (n._id === note._id ? updated : n))
      );
      toast.success(nextStatus === "done" ? "Marked as done" : "Moved back to todo");
    } catch (error) {
      console.log("Error updating status", error);
      toast.error("Failed to update status");
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    >
      <Link
        to={`/note/${note._id}`}
        className={`card bg-base-100 hover:shadow-lg transition-all duration-200 border-t-4 border-solid ${
          isDone
            ? "border-[#00FF9D]/40 opacity-75"
            : "border-[#00FF9D]"
        }`}
      >
        <div className="card-body">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`card-title text-base-content ${
                isDone ? "line-through opacity-70" : ""
              }`}
            >
              {note.title}
            </h3>

            {note.priority && (
              <span
                className={`badge badge-sm capitalize shrink-0 ${
                  PRIORITY_STYLES[note.priority] || "badge-ghost"
                }`}
              >
                {note.priority}
              </span>
            )}
          </div>

          <p className="text-base-content/70 line-clamp-3">{note.content}</p>

          <div className="card-actions justify-between items-center mt-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleStatus}
                className={`btn btn-xs gap-1 rounded-full ${
                  isDone ? "btn-success" : "btn-outline btn-ghost"
                }`}
                title={isDone ? "Mark as todo" : "Mark as done"}
              >
                {isDone ? (
                  <CheckCircle2Icon className="size-3.5" />
                ) : (
                  <CircleIcon className="size-3.5" />
                )}
                {isDone ? "Done" : "Todo"}
              </button>

              <span className="text-xs text-base-content/60">
                {formatDate(new Date(note.createdAt))}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <PenSquareIcon className="size-4" />
              <button
                type="button"
                className="btn btn-ghost btn-xs text-error"
                onClick={(e) => handleDelete(e, note._id)}
              >
                <Trash2Icon className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default Notecard;