import { Link } from "react-router-dom"
import { PenSquareIcon, Trash2Icon } from "lucide-react"
import {formatDate} from "../lib/utils"
import { motion } from "motion/react";
import api from "../lib/axios";
import toast from "react-hot-toast";

const Notecard = ({ note, setNotes }) => {
   const handleDelete = async (e, id) => {
    e.preventDefault(); 

    if (!window.confirm("Are you sure you want to delete this note?")) return;

    try {
      await api.delete(`/notes/${id}`);
      setNotes((prev) => prev.filter((note) => note._id !== id)); 
      toast.success("Note deleted successfully");
    } catch (error) {
      console.log("Error in handleDelete", error);
      toast.error("Failed to delete note");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, scale: 1.015 }}
      whileTap={{ scale: 0.99 }}
     transition={{ duration: 0.28, ease: "easeOut" }}
    >
      <Link
        to={`/note/${note._id}`}
        className="card bg-base-100 hover:shadow-lg transition-all duration-200 border-t-4 border-solid border-success"
      >
        <div className="card-body">
          <h3 className="card-title text-base-content">{note.title}</h3>
          <p className="text-base-content/70 line-clamp-3">{note.content}</p>
          <div className="flex items-center justify-between">
            <span>{formatDate(new Date(note.createdAt))}</span>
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
  )
}

export default Notecard
