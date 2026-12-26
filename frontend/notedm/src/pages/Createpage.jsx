import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeftIcon } from "lucide-react";
import { motion } from "motion/react";
import api from "../lib/axios";

const Createpage = () => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      toast.error("All fields are required");
      return;
    }

    setLoading(true);
    try {
      await api.post("/notes", {
        title: title.trim(),
        content: content.trim(),
      });
      toast.success("Note created");
      navigate("/");
    } catch (error) {
      console.error("error from creating notes", error);
      if (error.response?.status === 429) {
        toast.error("Slow down! You're creating notes too fast", {
          duration: 4000,
          icon: "❌",
        });
      } else {
        toast.error(error.response?.data?.message || "Failed to create note");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="min-h-screen px-3 sm:px-6 lg:px-8 py-6 sm:py-10"
    >
      <div className="max-w-2xl mx-auto">
        <Link to="/" className="btn btn-ghost btn-sm sm:btn-md mb-5 gap-2">
          <ArrowLeftIcon className="size-4 sm:size-5" />
          <span>Back to Notes</span>
        </Link>

        <div className="card bg-base-100/95 border border-success/20 shadow-xl">
          <div className="card-body p-4 sm:p-8">
            <h2 className="card-title text-xl sm:text-2xl mb-4">Create New Note</h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="form-control">
                <label className="label font-sans tracking-wide text-sm sm:text-base pb-1.5">
                  <span className="label-text">Title</span>
                </label>
                <input
                  type="text"
                  placeholder="Note Title"
                  className="input input-bordered w-full text-base sm:text-lg"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="form-control">
                <label className="label font-sans tracking-wide text-sm sm:text-base pb-1.5">
                  <span className="label-text">Content</span>
                </label>
                <textarea
                  placeholder="Write your note here..."
                  className="textarea textarea-bordered w-full h-36 sm:h-48 text-base sm:text-lg leading-relaxed"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>

              <div className="card-actions justify-end pt-2">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="btn btn-success w-full sm:w-auto"
                  disabled={loading}
                >
                  {loading ? "Creating..." : "Create Note"}
                </motion.button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Createpage;