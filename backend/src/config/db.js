import mongoose from "mongoose"

export const connectdb=async()=>{
    try {
        await mongoose.connect(process.env.MONO_DB)
        console.log("monogodb connected")
    } catch (error) {
        console.log("monogodb error:",error)
    }
}