# EX2 – Lab 5 Part 2–3: Real-Time Agentic Web Chat Workspace

| Bài | Nội dung | File chính |
|---|---|---|
| **Ex 2.1** Real-time frontend | Hook `useRealtimeRoom`: deps chỉ `[roomId]`, cleanup `unbind_all` + `unsubscribe` + `disconnect` (hết leak WebSocket); key lấy từ `import.meta.env.VITE_PUSHER_KEY`; Firebase **v10+ modular** (`initializeApp`, `getAuth`, `signInWithPopup`) | `frontend/src/hooks/useRealtimeRoom.js`, `frontend/src/lib/firebase.js` |
| **Ex 2.2** Real-time backend | Express 5 + Mongoose 8; schema `roomId, senderUid, senderName, role, text` + `timestamps: true`; `Message.watch([{ $match: { operationType: 'insert' } }])` → `pusher.trigger('room-<id>', 'chat-message', {_id: doc._id.toString(), ...})`, tự reconnect bằng resume token; key từ `process.env`; middleware xác thực Firebase ID token | `backend/src/changeStream.js`, `backend/src/models/Message.js`, `backend/src/middleware/verifyFirebaseToken.js` |
| **Ex 3.1** WebMCP | `modelContext.registerTool('searchEvidenceClips')` với `readOnlyHint: true`, teardown khi unmount (`AbortSignal` + `unregisterTool`) | `frontend/src/hooks/useEvidenceMcp.js` |
| **Ex 3.2** Safety & polish | Tool ghi `sendSupportMessage` bắt buộc `requestUserInteraction()` (modal xác nhận) trước khi gọi API; `public/llms.txt` (API schema, rate limit, security policy); UI dùng **Tailwind CSS + CSS Module + lucide-react**, không còn styled-components / phosphor-react | `frontend/src/mcp/sendSupportMessage.js`, `frontend/src/components/ConfirmDialog.jsx`, `frontend/public/llms.txt` |
| **Sprint 3** | Gộp tất cả thành 1 workspace; badge **Active WebSocket: 1**; `npm run burst` bắn 10 tin qua Change Stream; danh sách tin `role="log" aria-live="polite"`; Agent Simulator để test duyệt tin do agent gửi | `frontend/src/components/ChatWorkspace.jsx`, `backend/scripts/burst.js` |

> Slide ghi "React 9", nhưng React chưa có bản 9. Project dùng **React 19** (bản mới nhất).

Luồng dữ liệu:
```
UI (Composer / AI agent) --POST + Bearer token--> Express 5 --insert--> MongoDB
MongoDB --Change Stream--> server --pusher.trigger--> Pusher --1 WebSocket--> useRealtimeRoom --> UI
```

---

## 1. Chuẩn bị 3 dịch vụ (làm 1 lần, khoảng 15 phút)

### 1.1 Pusher Channels (miễn phí)
1. Đăng ký ở https://dashboard.pusher.com → **Channels** → **Create app**. Đặt tên tuỳ ý, cluster chọn **ap1 (Singapore)**.
2. Vào **App Keys**, copy `app_id`, `key`, `secret`, `cluster`.

### 1.2 Firebase Authentication (miễn phí)
1. Vào https://console.firebase.google.com → **Add project**.
2. **Build → Authentication → Get started → Sign-in method → Google → Enable → Save**.
3. **Project settings (bánh răng) → General → Your apps → biểu tượng `</>` (Web)**, đăng ký app. Copy `apiKey`, `authDomain`, `projectId`, `appId`.
4. `localhost` đã có sẵn trong **Authentication → Settings → Authorized domains**, không cần thêm.

### 1.3 MongoDB phải chạy replica set (bắt buộc cho Change Streams)
Change Streams **không chạy** trên MongoDB standalone. Chọn 1 trong 2 cách:

**Cách A – MongoDB đã cài trên Windows (service):**
1. Mở **Notepad bằng Run as administrator**, mở file
   `C:\Program Files\MongoDB\Server\<phiên bản>\bin\mongod.cfg`
2. Tìm dòng `#replication:` và thay bằng (giữ đúng 2 dấu cách thụt đầu dòng):
   ```yaml
   replication:
     replSetName: rs0
   ```
3. Mở PowerShell **Run as administrator**: `Restart-Service MongoDB`
4. Mở **Compass**, kết nối `mongodb://localhost:27017`, bấm tab **>_ MONGOSH** ở dưới cùng, gõ `rs.initiate()` rồi Enter. Thấy `ok: 1` là được.
5. EX1 vẫn chạy bình thường sau khi đổi.

**Cách B – Docker:** tắt service MongoDB của Windows trước, rồi trong thư mục `EX2` chạy `docker compose up -d`.

URI dùng cho cả 2 cách: `mongodb://127.0.0.1:27017/lab5_chat?directConnection=true`

---

## 2. Chạy project

```bash
# Terminal 1 – backend (port 5001)
cd EX2/backend
copy .env.example .env        # điền PUSHER_* và FIREBASE_PROJECT_ID
npm install
npm run seed                  # tạo evidence clips
npm run dev

# Terminal 2 – frontend (port 5174)
cd EX2/frontend
copy .env.example .env        # điền VITE_PUSHER_* và VITE_FIREBASE_*
npm install
npm run dev                   # mở http://localhost:5174
```

Khi backend khởi động đúng sẽ có các dòng `express@5.x · mongoose@8.x` và `[stream] watching messages`.
Nếu thấy `MongoDB chưa chạy replica set` thì làm lại mục 1.3.

### Kiểm chứng Sprint 3
- **1 WebSocket / 10 tin:** mở DevTools → **Network → WS**, rồi ở Terminal 3 chạy `cd EX2/backend` và `npm run burst`. 10 tin sẽ hiện trên UI. Trong tab WS, chỉ 1 dòng `ws-ap1.pusher.com` còn mở, bấm vào → **Messages** sẽ thấy 10 frame `chat-message`.
  - Ở chế độ dev, React StrictMode cố ý mount 2 lần nên tab WS có thể có thêm 1 dòng đã **đóng** ngay lúc đầu. Đó chính là cleanup chạy đúng. Số kết nối **đang mở** vẫn là 1, và badge `Active WebSocket: 1` xác nhận điều đó.
- **Duyệt tin do agent gửi:** trong panel **Agent Simulator**, chọn `sendSupportMessage`, bấm **Thử prompt injection**, rồi **Run as AI agent**. Modal hiện nguyên văn nội dung, bấm **Huỷ** sẽ ra `Action canceled by user`. Làm lại với **Appeal hợp lệ** rồi bấm **Xác nhận gửi**: tin hiện với nhãn **AI Agent**.
- **Accessibility:** DevTools → **Elements**, chọn danh sách tin để thấy `role="log" aria-live="polite"`. Có thể chạy thêm **Lighthouse → Accessibility**.

> **Agent Simulator** là polyfill WebMCP chỉ dùng khi dev, vì Chrome bản thường chưa bật WebMCP. Nếu dùng Chrome có bật flag WebMCP, app tự dùng API thật (`document.modelContext` / `navigator.modelContext`) và panel này tự ẩn.

---

## 3. Danh sách ảnh cần chụp

**Ex 2.1**
1. Code `useRealtimeRoom.js` (deps `[roomId]`, cleanup 3 lệnh, `import.meta.env.VITE_PUSHER_KEY`).
2. Code `lib/firebase.js` (`initializeApp`, `getAuth`, `signInWithPopup`).
3. `frontend/.env.example` cùng `.gitignore` có `.env` (key không bị hardcode, không bị push).
4. Màn hình đăng nhập Google và màn hình chat sau khi đăng nhập.

**Ex 2.2**

5. Code `models/Message.js` (schema chuẩn hoá + `timestamps: true`).
6. Code `changeStream.js` (`watch` + `$match insert` + `pusher.trigger` + `_id.toString()`).
7. Code `middleware/verifyFirebaseToken.js`.
8. Terminal backend: `express@5 · mongoose@8` và `[stream] watching messages`, kèm log `[stream] -> room-general chat-message ...` khi có tin.
9. Test API: gọi không kèm token → **401**, gọi có token → **200/201**. Lấy token bằng cách gõ `await window.__getIdToken()` trong Console, rồi dùng file `backend/api.http`.

**Ex 3.1 / 3.2**

10. Code `hooks/useEvidenceMcp.js` (`registerTool`, `readOnlyHint: true`, `unregisterTool` trong cleanup).
11. Code `mcp/sendSupportMessage.js` (`requestUserInteraction`, throw khi bị huỷ).
12. Mở `http://localhost:5174/llms.txt` trên trình duyệt.
13. `frontend/package.json`: có `lucide-react` và `tailwindcss`, không có `styled-components` hay `phosphor-react`.
14. Agent Simulator chạy `searchEvidenceClips`, hiện kết quả JSON.

**Sprint 3**

15. DevTools **Network → WS** lúc đang chạy `npm run burst`: 1 kết nối đang mở, 10 frame `chat-message`.
16. Badge `Pusher: connected` và `Active WebSocket: 1` khi UI đã có 10 tin.
17. Modal xác nhận khi agent gửi nội dung prompt injection, rồi kết quả `Action canceled by user` sau khi bấm Huỷ.
18. Agent gửi appeal hợp lệ sau khi bấm Xác nhận: tin hiện với nhãn **AI Agent**.
19. Elements có `role="log" aria-live="polite"`, hoặc điểm Lighthouse Accessibility.
