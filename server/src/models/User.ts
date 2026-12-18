import mongoose, { Schema, Document } from "mongoose";
import bcrypt from "bcryptjs";

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  image?: string;
  githubUsername?: string;
  leetcodeUsername?: string;
  jobRole?: string;
  company?: string;
  experience?: string;
  resumeUrl?: string;
  bio?: string;
  location?: string;
  website?: string;
  skills?: string[];
  connections?: string[];
  createdAt: Date;
  updatedAt: Date;
  matchPassword(enteredPassword: string): Promise<boolean>;
}

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String },
    image: { type: String, default: "" },
    githubUsername: { type: String, default: "" },
    leetcodeUsername: { type: String, default: "" },
    jobRole: { type: String, default: "" },
    company: { type: String, default: "" },
    experience: { type: String, default: "" },
    resumeUrl: { type: String, default: "" },
    bio: { type: String, default: "" },
    location: { type: String, default: "" },
    website: { type: String, default: "" },
    skills: { type: [String], default: [] },
    connections: { type: [String], default: [] },
  },
  { timestamps: true }
);

// Hash password before saving if modified
UserSchema.pre<IUser>("save", async function (next) {
  if (!this.isModified("password") || !this.password) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to verify password
UserSchema.methods.matchPassword = async function (enteredPassword: string): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
