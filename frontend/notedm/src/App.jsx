import {Route,Routes} from 'react-router-dom'
import Homepage from './pages/Homepage.jsx'
import Createpage from './pages/Createpage.jsx'
import Detelpage from './pages/Detelpage.jsx'

const App = () => {
  return (
      <div  data-theme="forest" className=" min-h-screen relative overflow-y-clip h-full w-full" >
        <div className="absolute inset-0 -z-10 h-full w-full items-center px-5 py-24 [background:radial-gradient(125%_125%_at_50%_10%,#000_60%,#00FF9D40_100%)]" />
      <Routes >
        <Route path="/" element={<Homepage />} />
        <Route path="/create" element={<Createpage />} />
        <Route path="/note/:id" element={<Detelpage />} />
      </Routes>
    </div>
  )
}

export default App
