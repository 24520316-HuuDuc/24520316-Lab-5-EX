import Message from './models/Message.js';

/**
 * Resilient Event Streaming:
 *  - watch() chỉ lấy sự kiện insert
 *  - broadcast fullDocument kèm _id (string) để React dùng làm key ổn định
 *  - lưu resume token; khi stream lỗi -> mở lại với resumeAfter + backoff
 *    => không mất sự kiện trong lúc reconnect
 */
export function startMessageStream(pusher) {
  let stream;
  let resumeToken = null;
  let attempt = 0;
  let stopped = false;

  const open = () => {
    const options = resumeToken ? { resumeAfter: resumeToken } : {};
    stream = Message.watch([{ $match: { operationType: 'insert' } }], options);
    console.log(`[stream] watching messages${resumeToken ? ' (resumed)' : ''}`);

    stream.on('change', async (change) => {
      resumeToken = change._id;
      attempt = 0;
      const doc = change.fullDocument;
      try {
        await pusher.trigger(`room-${doc.roomId}`, 'chat-message', {
          _id: doc._id.toString(),
          text: doc.text,
          senderName: doc.senderName,
          senderUid: doc.senderUid,
          role: doc.role,
          roomId: doc.roomId,
          createdAt: doc.createdAt,
        });
        console.log(`[stream] -> room-${doc.roomId} chat-message ${doc._id}`);
      } catch (err) {
        console.error('[pusher] trigger failed:', err.message);
      }
    });

    stream.on('error', (err) => {
      if (/replica set|\$changeStream stage is only supported/i.test(err.message)) {
        console.error(
          '\n[stream] ❌ MongoDB chưa chạy replica set -> Change Streams không hoạt động.\n' +
            '         Xem README mục "MongoDB replica set" (Windows: thêm replSetName rồi rs.initiate()).\n'
        );
        return;
      }
      console.error('[stream] error:', err.message);
      Promise.resolve(stream.close()).catch(() => {});
      if (stopped) return;
      const delay = Math.min(30_000, 1000 * 2 ** attempt++);
      console.log(`[stream] reconnecting in ${delay}ms`);
      setTimeout(open, delay);
    });
  };

  open();

  return async () => {
    stopped = true;
    await Promise.resolve(stream?.close()).catch(() => {});
  };
}
