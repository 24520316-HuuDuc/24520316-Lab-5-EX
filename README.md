# Lab 5 – Handcam POV 60fps Reels & Atomic Petition Counter

| Phần | Nội dung | File chính |
|---|---|---|
| **Ex 1.1 – Reels Frontend** | 100dvh + `scroll-snap-type: y mandatory` + `object-fit: cover`; auto-play bằng `IntersectionObserver({ threshold: 0.75 })`, `play().catch()`, pause khi ra khỏi màn hình; bỏ `react-ticker` + MUI v4 → marquee CSS `@keyframes` + nút `<button>` semantic | `frontend/src/components/ReelCard.jsx`, `frontend/src/App.css`, `frontend/src/components/Marquee.jsx` |
| **Ex 1.2 – Reels Backend** | Express 5 + Mongoose 8, bỏ callback & cờ connect cũ; schema `likes: String` → `endorsements: { type: Number, default: 0, min: 0 }`; `findByIdAndUpdate` + `$inc` nguyên tử | `backend/src/routes/reels.js`, `backend/src/models/Reel.js`, `backend/src/db.js`, `backend/scripts/migrate-likes.js` |
| **Sprint 2** | Nối nút ✊ Endorse với `PATCH /api/v2/reels/:id/endorse`; HUD “Playing x/y” kiểm chứng auto-pause; script stress test đồng thời | `ReelCard.jsx` (`handleEndorse`), `PlaybackHUD.jsx`, `backend/scripts/stress-test.js` |

Frontend chỉ còn 2 dependency: `react` và `react-dom`.

---

## 1. Cài đặt & chạy

Yêu cầu: Node ≥ 20, MongoDB (local, Docker hoặc Atlas).

```bash
# MongoDB (nếu dùng Docker)
docker compose up -d

# Backend
cd backend
cp .env.example .env          # sửa MONGODB_URI nếu cần
npm install
npm run seed                  # tạo 5 reel mẫu
npm run dev                   # http://localhost:5000

# Frontend (terminal khác)
cd frontend
npm install
npm run dev                   # http://localhost:5173  (Vite proxy /api -> :5000)
```

> Video mẫu lấy từ Google sample bucket. Muốn dùng clip handcam của nhóm: bỏ file vào `frontend/public/videos/`, rồi sửa `videoUrl: '/videos/ten-file.mp4'` trong `backend/scripts/seed.js` và chạy lại `npm run seed`.

### Demo migration `likes: String` → `endorsements: Number`
```bash
npm run seed:legacy   # tạo dữ liệu kiểu Lab 4: likes "128", "42", "", "7", "abc"
npm run migrate       # chuyển thành endorsements 128, 42, 0, 7, 0 và xoá field likes
```

### Stress test atomic
```bash
npm run stress -- 200            # 200 PATCH đồng thời -> phải PASS, lost updates = 0
```
Tuỳ chọn (để so sánh): đặt `ENABLE_NAIVE_DEMO=true` trong `.env`, khởi động lại server rồi chạy `npm run stress:naive -- 200`. Route read-modify-write sẽ **FAIL** vì mất lượt. Nhớ tắt lại sau khi chụp.

### API
| Method | Path | Kết quả |
|---|---|---|
| GET | `/api/health` | trạng thái server + DB |
| GET | `/api/v2/reels` | danh sách reel |
| GET | `/api/v2/reels/:id` | 1 reel |
| PATCH | `/api/v2/reels/:id/endorse` | 200 + reel mới (`endorsements` +1) · 404 không tồn tại · 400 id sai |

File `backend/api.http` có sẵn các request để test bằng VS Code REST Client.

---

## 2. Danh sách ảnh cần chụp (screenshot checklist)

Mẹo: mở Chrome DevTools → Toggle device toolbar (Ctrl+Shift+M) → chọn iPhone 12/14 Pro để giao diện giống điện thoại.

### Exercise 1.1 – Frontend
1. **Code `ReelCard.jsx`**: đoạn `useEffect` có `IntersectionObserver`, `threshold: 0.75`, `play().catch(() => {})`, `pause()` và `observer.disconnect()`.
2. **Code `App.css`**: các khối `.feed` (`100dvh`, `scroll-snap-type: y mandatory`), `.reel__video` (`object-fit: cover`) và `@keyframes marquee`.
3. **`frontend/package.json`**: chỉ có `react` và `react-dom` (không còn `react-ticker` và `@material-ui/core`).
4. **Giao diện app** ở chế độ mobile: 1 reel phủ kín màn hình, thanh marquee vàng đang chạy, cột nút Endorse / Mute / Pause.

### Exercise 1.2 – Backend
5. **Code `Reel.js`**: `endorsements: { type: Number, default: 0, min: 0 }`.
6. **Code `routes/reels.js`**: route `PATCH /api/v2/reels/:id/endorse` dùng `findByIdAndUpdate` + `{ $inc: { endorsements: 1 } }`.
7. **Code `db.js`**: `mongoose.connect(uri)` không có `useNewUrlParser` / `useUnifiedTopology`, không callback.
8. **Terminal backend khi khởi động**: dòng `express@5.x · mongoose@8.x` và `listening on http://localhost:5000`.
9. **Terminal migration**: output `npm run seed:legacy` + `npm run migrate` (bảng likes cũ → endorsements mới).
10. **Test API** (Postman / REST Client / curl): PATCH trả **200** với `endorsements` tăng, PATCH id không tồn tại trả **404**, id sai format trả **400**.

### Sprint 2 – Tích hợp & kiểm chứng
11. **DevTools → Network** khi bấm nút ✊: request `PATCH /api/v2/reels/<id>/endorse` status 200, tab Response có `endorsements`.
12. **Auto-pause khi cuộn nhanh**: cuộn liên tục vài reel rồi chụp HUD góc phải trên hiện **`✔ Playing 1/5`**, kèm tab **Console** có log `[ReelCard #n] ▶ play / ⏸ pause` xen kẽ.
13. **Stress test atomic**: terminal `npm run stress -- 200` hiện bảng `before / after / delta / lost updates = 0` và **✅ PASS**.
14. **Click liên tục trên UI**: ghi số trước, bấm Endorse thật nhanh khoảng 20–30 lần, F5 reload → số sau reload = số trước + số lần bấm. Chụp 2 ảnh trước / sau.
15. **MongoDB Compass / mongosh**: document reel đó có `endorsements` đúng bằng số trên UI, không còn field `likes`.
16. *(Tuỳ chọn, điểm cộng)* `npm run stress:naive -- 200` hiện **❌ FAIL** với lost updates > 0 → so sánh với ảnh 13 để chứng minh `$inc` chống được race condition.
