import {useNavigate, Link } from "react-router-dom"
import toast from "react-hot-toast"
import { useState } from "react"
import {ArrowLeftIcon} from "lucide-react"
import {motion} from "motion/react"
import api from "../lib/axios"

const Createpage = () => {

  const [title, settitle] = useState("")
  const [content, setcontent] = useState("")
  const [loading, setloading] = useState(false)
  const navigate=useNavigate()

  const handlesubmit=async (e)=>{
   e.preventDefault();

   if(!title.trim()||!content.trim()){
    toast.error("All fields are required")
    return
   }
   setloading(true)
   try {
    await api.post("/notes",{
      title,
      content
    })
    toast.success("Note created")
    navigate("/")
   } catch (error) {
    console.error("error from creating notes",error)
    if (error.response?.status === 429){
      toast.error("slow down! You're creating notes to fast",{
        duration:4000,
        icon:"❌"
      })
    }else{
      toast.error("Failed to create notes")
    }
   }finally{
    setloading(false)
   }
  }

  return (
    <motion.div
    initial={{opacity:0,y:20}}
    animate={{opacity:1,y:0}}
    transition={{duration:0.5}}
    className="min-h-screen bg-base-200">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Link to={"/"} className="btn btn-ghost mb-6">
            <ArrowLeftIcon className="size-5" />
            Back to Notes
          </Link>

          <div className="card bg-base-100">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">Create New Note</h2>
              <form onSubmit={handlesubmit}>
                <div className="form-control   mb-4">
                  <label className="label font-sans tracking-wide text-lg p-1 ml-2">
                    <span className="label-text">Title</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Note Title"
                    className="input w-full p-4 text-lg tracking-wide outline-none text-gray-100 font-sans input-bordered "
                    value={title}
                    onChange={(e) => settitle(e.target.value)}
                  />
                </div>

                <div className="form-control flex flex-col mb-4">
                  <label className="label font-sans tracking-wide text-lg p-1">
                    <span className="label-text">Content</span>
                  </label>
                  <textarea
                    placeholder="Write your note here..."
                    className="textarea w-full p-4 text-lg tracking-wide outline-none text-gray-100 font-sans textarea-bordered h-32"
                    value={content}
                    onChange={(e) => setcontent(e.target.value)}
                  />
                </div>

                <div className="card-actions justify-end">
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? "Creating..." : "Create Note"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default Createpage
