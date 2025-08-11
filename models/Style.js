import mongoose from "mongoose";

const styleSchema = new mongoose.Schema({
  name: String,
  description: String,
  imageURL: String
});

export default mongoose.model("Style", styleSchema);
