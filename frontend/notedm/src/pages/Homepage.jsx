import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { AnimatePresence, motion } from "motion/react";
import { SearchIcon } from "lucide-react";
import Navbar from "../components/Navbar";
import RateLimitedUI from "../components/RatelimitedUI";
import Notecard from "../components/Notecard";
import NotesNotFound from "../components/NotesNotFound";
import VoiceAssistant from "../components/VoiceAssistant";
import api from "../lib/axios";

const HomePage = () => {
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "todo" | "done"
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const res = await api.get("/notes");
        setNotes(res.data);
        setIsRateLimited(false);
      } catch (error) {
        console.log("Error fetching notes", error.response);
        if (error.response?.status === 429) {
          setIsRateLimited(true);
        } else {
          toast.error("Failed to load notes");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, []);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((note) => {
      const status = note.status || "todo";
      const matchesStatus = statusFilter === "all" || status === statusFilter;
      const matchesSearch =
        !q ||
        note.title?.toLowerCase().includes(q) ||
        note.content?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [notes, statusFilter, searchQuery]);

  const counts = useMemo(() => {
    const done = notes.filter((n) => n.status === "done").length;
    return { all: notes.length, todo: notes.length - done, done };
  }, [notes]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen"
    >
      <Navbar />
      {isRateLimited && <RateLimitedUI />}

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8">
        {loading && (
          <div className="text-center text-success py-12 text-base sm:text-lg">
            Loading notes...
          </div>
        )}

        {!loading && notes.length === 0 && !isRateLimited && <NotesNotFound />}

        {!loading && notes.length > 0 && !isRateLimited && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div className="join">
                {[
                  { key: "all", label: `All (${counts.all})` },
                  { key: "todo", label: `Todo (${counts.todo})` },
                  { key: "done", label: `Done (${counts.done})` },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    className={`btn btn-sm join-item ${
                      statusFilter === tab.key ? "btn-success" : "btn-ghost bg-base-100/70"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <label className="input input-bordered input-sm flex items-center gap-2 w-full sm:w-64 bg-base-100/80">
                <SearchIcon className="size-4 opacity-60" />
                <input
                  type="text"
                  className="grow"
                  placeholder="Search notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </label>
            </div>

            {filteredNotes.length === 0 ? (
              <div className="text-center py-12 text-base-content/60">
                No matching notes found.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                <AnimatePresence mode="popLayout">
                  {filteredNotes.map((note) => (
                    <Notecard key={note._id} note={note} setNotes={setNotes} />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </>
        )}
      </div>

      <VoiceAssistant
        onNoteUpdated={(updatedNote) => {
          setNotes((prev) =>
            prev.map((n) => (n._id === updatedNote._id ? updatedNote : n))
          );
        }}
      />
    </motion.div>
  );
};

export default HomePage;