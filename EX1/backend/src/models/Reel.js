import mongoose from 'mongoose';

const { Schema, model } = mongoose;

/**
 * Schema correction (Lab 4 -> Lab 5):
 *   legacy:  likes: String            // "42", "", "abc" ... không cộng được, dễ race
 *   new:     endorsements: Number     // số nguyên, mặc định 0, không âm
 */
const reelSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    creator: { type: String, required: true, trim: true, maxlength: 60 },
    caption: { type: String, default: '', maxlength: 300 },
    videoUrl: { type: String, required: true },
    poster: { type: String, default: '' },
    endorsements: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'endorsements must be an integer',
      },
    },
  },
  { timestamps: true }
);

export const Reel = model('Reel', reelSchema);
export default Reel;
