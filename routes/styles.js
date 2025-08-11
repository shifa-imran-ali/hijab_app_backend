import express from "express";
import Style from "../models/Style.js";
import Review from "../models/Review.js";
import firebaseAuth from "../middleware/firebaseAuth.js";
import { Types } from "mongoose";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const styles = await Style.find({});
    return res.json({ ok: true, styles });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!Types.ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid id" });

    const style = await Style.findById(id);
    if (!style) return res.status(404).json({ message: "Style not found" });

    const reviews = await Review.find({ styleId: id }).sort({ createdAt: -1 });
    const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) : 0;
    return res.json({ ok: true, style, reviews, avgRating: avg });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
});

router.post("/:id/reviews", firebaseAuth, async (req, res) => {
  try {
    const id = req.params.id;
    if (!Types.ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid id" });
    const { rating, comment } = req.body;
    if (!rating || rating < 1 || rating > 5) return res.status(400).json({ message: "Rating 1-5 required" });

    const review = await Review.create({
      styleId: id,
      userId: req.user._id,
      userEmail: req.user.email,
      rating,
      comment: comment || ""
    });

    const reviews = await Review.find({ styleId: id }).sort({ createdAt: -1 });
    const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) : 0;

    return res.json({ ok: true, review, avgRating: avg });
  } catch (err) {
    console.error("post review err:", err);
    return res.status(500).json({ ok: false, message: err.message });
  }
});

export default router;
