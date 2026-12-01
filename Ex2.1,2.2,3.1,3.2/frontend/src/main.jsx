// Phải đứng đầu: đếm WebSocket trước khi pusher-js tạo kết nối (dev only)
import './debug/wsCounter.js';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { installWebMcpPolyfill } from './mcp/devPolyfill.js';
import App from './App.jsx';
import './index.css';

if (import.meta.env.VITE_WEBMCP_SIMULATOR !== 'false') {
  installWebMcpPolyfill(); // tự bỏ qua nếu trình duyệt đã có WebMCP native
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
