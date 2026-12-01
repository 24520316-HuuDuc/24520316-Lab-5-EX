import { postMessageToApi } from '../api/client.js';
import { requestHumanConfirmation } from './confirmBus.js';

const ROOM_ID_RE = /^[a-z0-9-]{1,40}$/;
const MAX_LEN = 500;

/**
 * Ex 3.2 – Tool GHI dữ liệu (state-mutating) => bắt buộc human-in-the-loop.
 * Phòng prompt injection: validate input + người dùng phải thấy NGUYÊN VĂN
 * nội dung agent định gửi và tự bấm xác nhận trước khi có network request.
 */
export const sendSupportMessageTool = {
  name: 'sendSupportMessage',
  description:
    'Post a public appeal message to a chat room on behalf of the signed-in user. ' +
    'Always requires explicit human confirmation before sending.',
  inputSchema: {
    type: 'object',
    properties: {
      roomId: { type: 'string', description: 'Room slug, e.g. "pgs-handcam"', pattern: '^[a-z0-9-]{1,40}$' },
      message: { type: 'string', description: `Message text (max ${MAX_LEN} chars)`, maxLength: MAX_LEN },
    },
    required: ['roomId', 'message'],
  },
  annotations: { readOnlyHint: false, consequentialHint: true },

  execute: async ({ roomId, message }, client) => {
    if (!ROOM_ID_RE.test(String(roomId))) throw new Error('Invalid roomId');
    const text = String(message ?? '').trim();
    if (!text || text.length > MAX_LEN) throw new Error(`message must be 1–${MAX_LEN} chars`);

    // Enforce Human Confirmation Modal for State Mutation
    const confirmed = await requestHumanConfirmation(
      client,
      `Post public appeal to room ${roomId}: "${text}"?`,
      { roomId, text, tool: 'sendSupportMessage' }
    );

    if (!confirmed) throw new Error('Action canceled by user');
    return await postMessageToApi(roomId, text, 'agent');
  },
};
