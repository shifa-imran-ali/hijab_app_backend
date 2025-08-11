import mongoose from "mongoose";
import dotenv from "dotenv";
import Style from "./models/Style.js";
dotenv.config();

mongoose.connect(process.env.MONGODB_URI).then(async ()=>{
  await Style.deleteMany({});
  await Style.insertMany([
    { name: "Elegant Wrap", imageURL: "https://i.imgur.com/C0a1sXK.jpg", description: "A neat, elegant wrap" },
    { name: "Layered Hijab", imageURL: "https://i.imgur.com/7kQZ6b2.jpg", description: "Soft layers for comfort" }
  ]);
  console.log("seed done");
  process.exit(0);
});
