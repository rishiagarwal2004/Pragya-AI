import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Normal email/password users ke liye
    password: {
      type: String,
      minlength: 6,
      required: function () {
        return !this.googleId;
      },
    },

    // Google OAuth users ke liye
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },

    stats: {
      quizzesTaken: { type: Number, default: 0 },
      totalCorrect: { type: Number, default: 0 },
      totalQuestions: { type: Number, default: 0 },
      studyStreak: { type: Number, default: 0 },
      points: { type: Number, default: 0 },
      lastActiveDate: { type: Date, default: null },
      badges: [{ type: String }],
    },
  },
  { timestamps: true }
);

// Password ko sirf tab hash karo jab password present ho
userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) {
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);

  next();
});

// Normal login ke liye
userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) {
    return false;
  }

  return bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", userSchema);