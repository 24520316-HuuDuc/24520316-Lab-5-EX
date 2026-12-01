import mongoose from 'mongoose';

const { Schema, model } = mongoose;

export const ROOM_ID_RE = /^[a-z0-9-]{1,40}$/;
export const ROLES = ['user', 'agent', 'system'];

/**
 * Schema normalization (thay các field không validate của slide 16–28 cũ):
 * roomId, senderUid, senderName, role + timestamps: true (createdAt/updatedAt)
 */
const messageSchema = new Schema(
  {
    roomId: { type: String, required: true, trim: true, lowercase: true, match: ROOM_ID_RE, index: true },
    senderUid: { type: String, required: true },
    senderName: { type: String, required: true, trim: true, maxlength: 80 },
    role: { type: String, enum: ROLES, default: 'user' },
    text: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
  },
  { timestamps: true }
);

messageSchema.index({ roomId: 1, createdAt: -1 });

export const Message = model('Message', messageSchema);
export default Message;
