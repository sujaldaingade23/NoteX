import { Link } from "react-router-dom"
import { PlusIcon} from "lucide-react"


const Navbar = () => {
  return (
   <header className="sticky top-0 z-5  border-b border-orange-500/20 bg-gradient-to-r from-black via-green-900/95  to-green-800 shadow-lg shadow-orange-950/30 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 py-3.5">
        <div className="mx-auto max-w-6xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex flex-row gap-2 items-center">
              <img src="/logo.svg" alt="Notes app logo" className="w-8 h-8 rounded-lg" />
              <h1 className="text-4xl flex flex-col font-extrabold tracking-wide bg-gradient-to-r from-emerald-700 via-green-700 to-teal-900 bg-clip-text text-transparent inline-block">
                  NoteX
                </h1>
                </div>
                <div className="flex items-center gap-4">
                <Link to={"/create"} className="btn btn-success">
                <PlusIcon className="size-5"/>
                <span>New Note</span>
                </Link>
                </div>
            </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar
