import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeftIcon, LoaderIcon, Trash2Icon } from "lucide-react";
import { motion } from "motion/react";
import api from "../lib/axios";
import AiAssistantPanel from "../components/AiAssistantPanel";

const Detelpage = () => {
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const res = await api.get(`/notes/${id}`);
        setNote(res.data);
      } catch (error) {
        console.log("Error in fetching note", error);
        toast.error(error.response?.data?.message || "Failed to fetch the note");
      } finally {
        setLoading(false);
      }
    };

    fetchNote();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this note?")) return;

    try {
      await api.delete(`/notes/${id}`);
      toast.success("Note deleted");
      navigate("/");
    } catch (error) {
      console.log("Error deleting the note:", error);
      toast.error("Failed to delete note");
    }
  };

  const handleSave = async () => {
    if (!note?.title?.trim() || !note?.content?.trim()) {
      toast.error("Please add a title and content");
      return;
    }

    setSaving(true);
    try {
      await api.put(`/notes/${id}`, {
        title: note.title.trim(),
        content: note.content.trim(),
      });
      toast.success("Note updated successfully");
      navigate("/");
    } catch (error) {
      console.log("Error saving the note:", error);
      toast.error(error.response?.data?.message || "Failed to update note");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoaderIcon className="animate-spin size-10 text-success" />
      </div>
    );
  }

  if (!note) {
    return (
      <div className="min-h-screen px-4 py-12 flex flex-col items-center justify-center gap-4 text-center">
        <p className="text-base-content/75">Note not found or unavailable.</p>
        <Link to="/" className="btn btn-success btn-sm">
          Back to Notes
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="min-h-screen px-3 sm:px-6 lg:px-8 py-6 sm:py-10"
    >
      <div className="max-w-2xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <Link to="/" className="btn btn-ghost btn-sm sm:btn-md w-fit gap-2">
            <ArrowLeftIcon className="size-4 sm:size-5" />
            <span>Back to Notes</span>
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            className="btn btn-error btn-outline btn-sm sm:btn-md w-full sm:w-auto gap-2"
          >
            <Trash2Icon className="size-4 sm:size-5" />
            <span>Delete Note</span>
          </button>
        </div>

        <div className="card bg-base-100/95 border border-success/20 shadow-xl">
          <div className="card-body p-4 sm:p-8 space-y-5">
            <div className="form-control">
              <label className="label font-sans tracking-wide text-sm sm:text-base pb-1.5">
                <span className="label-text">Title</span>
              </label>
              <input
                type="text"
                placeholder="Note title"
                className="input input-bordered w-full text-base sm:text-lg"
                value={note.title}
                onChange={(e) => setNote({ ...note, title: e.target.value })}
              />
            </div>

            <div className="form-control">
              <label className="label font-sans tracking-wide text-sm sm:text-base pb-1.5">
                <span className="label-text">Content</span>
              </label>
              <textarea
                placeholder="Write your note here..."
                className="textarea textarea-bordered w-full h-36 sm:h-48 text-base sm:text-lg leading-relaxed"
                value={note.content}
                onChange={(e) => setNote({ ...note, content: e.target.value })}
              />
            </div>

            <div className="card-actions justify-end pt-2">
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                className="btn btn-success w-full sm:w-auto"
                disabled={saving}
                onClick={handleSave}
              >
                {saving ? "Saving..." : "Save Changes"}
              </motion.button>
            </div>
          </div>
        </div>

        <AiAssistantPanel
          noteId={note._id || id}
          onApplyResult={(aiText) => {
            setNote((prev) => (prev ? { ...prev, content: aiText } : prev));
            toast.success("AI output applied to note. Click Save Changes to keep it.");
          }}
        />
      </div>
    </motion.div>
  );
};

export default Detelpage;