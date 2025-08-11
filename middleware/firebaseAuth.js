import admin from "firebase-admin";
import User from "../models/User.js";

export default async function firebaseAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const match = authHeader.match(/^Bearer (.*)$/);
    if (!match) return res.status(401).json({ message: "Missing auth token" });
    const idToken = match[1];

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

    req.user = user;
    req.firebaseUid = uid;
    next();
  } catch (err) {
    console.error("firebaseAuth error:", err);
    return res.status(401).json({ message: "Invalid auth token", detail: err.message });
  }
}
