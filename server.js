import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();
import admin from "firebase-admin";
import fs from "fs";

import stylesRouter from "./routes/styles.js";
import authRouter from "./routes/auth.js";

const app = express();
app.use(cors());
app.use(express.json());

// init firebase-admin with service account
if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
  const svc = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  admin.initializeApp({
    credential: admin.credential.cert(svc)
  });
} else {
  const path = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || "./serviceAccountKey.json";
  if (!fs.existsSync(path)) {
    console.error("Service account JSON not found:", path);
    process.exit(1);
  }
  const svc = JSON.parse(fs.readFileSync(path, "utf8"));
  admin.initializeApp({
    credential: admin.credential.cert(svc)
  });
}

// connect mongo
mongoose.connect('mongodb://localhost:27017/hijab_gallery', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(()=> console.log("MongoDB connected"))
.catch(err => { console.error("Mongo connect err", err); process.exit(1); });

// routes
app.use("/api/auth", authRouter);       // /api/auth/session (verify token, create user)
app.use("/api/styles", stylesRouter);   // styles, reviews endpoints

const PORT = process.env.PORT || 5000;
app.listen(PORT, ()=> console.log("Server listening on", PORT));
