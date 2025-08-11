import express from "express";
import admin from "firebase-admin";
import User from "../models/User.js";

const router = express.Router();

router.post("/session", async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ message: "Missing idToken" });

    const decoded = await admin.auth().verifyIdToken(idToken);
    const uid = decoded.uid;
    let user = await User.findOne({ uid });
    if (!user) {
      user = await User.create({
        uid,
        email: decoded.email || null,
        displayName: decoded.name || null,
        photoURL: decoded.picture || null
      });
    } else {
      let changed = false;
      if (decoded.email && user.email !== decoded.email) { user.email = decoded.email; changed = true; }
      if (decoded.name && user.displayName !== decoded.name) { user.displayName = decoded.name; changed = true; }
      if (decoded.picture && user.photoURL !== decoded.picture) { user.photoURL = decoded.picture; changed = true; }
      if (changed) await user.save();
    }
    return res.json({ ok: true, user });
  } catch (err) {
    console.error("auth/session err:", err);
    return res.status(401).json({ ok: false, message: err.message });
  }
});

export default router;
