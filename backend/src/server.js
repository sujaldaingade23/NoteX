import express from "express"
import route from "./routes/notesroutes.js";
import { connectdb } from "./config/db.js";
import dotenv from "dotenv"
import ratelimiter from "./middleware/ratelimiter.js";
import cors from "cors"




dotenv.config()

const app=express();
const PORT=process.env.PORT || 5001

app.use(express.json())

app.use(cors({
    origin:"http://localhost:5173"
}))

app.use(ratelimiter)

app.use("/api/notes",route)



connectdb().then(()=>{
app.listen(PORT,()=>{
    console.log("server stated",PORT)
})
})
