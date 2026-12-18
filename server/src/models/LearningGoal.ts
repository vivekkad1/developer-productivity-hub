import mongoose, { Schema, Document } from "mongoose";

export interface ILearningGoal extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  progress: number;
  startDate: Date;
  targetDate: Date;
  status: "Not Started" | "In Progress" | "Completed";
  createdAt: Date;
  updatedAt: Date;
}

const LearningGoalSchema: Schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    startDate: { type: Date, default: Date.now },
    targetDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["Not Started", "In Progress", "Completed"],
      default: "Not Started",
    },
  },
  { timestamps: true }
);

export default mongoose.models.LearningGoal || mongoose.model<ILearningGoal>("LearningGoal", LearningGoalSchema);
