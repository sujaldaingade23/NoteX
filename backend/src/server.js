import express from "express"
import route from "./routes/notesroutes.js";
import { connectdb } from "./config/db.js";
import dotenv from "dotenv"
import ratelimiter from "./middleware/ratelimiter.js";
import cors from "cors"
import path from "path"




dotenv.config()

const app=express();
const PORT=process.env.PORT || 5001
const __dirname=path.resolve()

app.use(express.json())
app.use(ratelimiter)

if(process.env.NODE_ENV !=="production"){

    app.use(cors({
        origin:"http://localhost:5173"
    }))
}


app.use("/api/notes",route)

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/notedm/dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/notedm/dist/index.html"));
  });
}


connectdb().then(()=>{
app.listen(PORT,()=>{
    console.log("server stated",PORT)
})
})
