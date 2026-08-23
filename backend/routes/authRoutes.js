import express from "express";
import passport from "../config/passport.js";

import {
  registerUser,
  loginUser,
  googleCallback,
  getMe,
} from "../controllers/authController.js";

import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", registerUser);

router.post("/login", loginUser);

// Google Login
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
);

// Google Callback
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${process.env.CLIENT_URL}/login?error=google_login_failed`,
  }),
  googleCallback
);

router.get("/me", protect, getMe);

export default router;