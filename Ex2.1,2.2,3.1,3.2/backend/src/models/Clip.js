import mongoose from 'mongoose';

const { Schema, model } = mongoose;

/** Evidence clip: handcam + FPS telemetry, dùng cho WebMCP tool searchEvidenceClips */
const clipSchema = new Schema(
  {
    player: { type: String, required: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true },
    match: { type: String, default: '' },
    telemetry: {
      avgFps: { type: Number, min: 0 },
      apm: { type: Number, min: 0 },
      inputLagMs: { type: Number, min: 0 },
    },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Clip = model('Clip', clipSchema);
export default Clip;
