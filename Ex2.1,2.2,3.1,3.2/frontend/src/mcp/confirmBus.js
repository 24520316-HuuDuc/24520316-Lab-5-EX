/**
 * Cầu nối giữa tool WebMCP (code ngoài React) và <ConfirmDialog/> (React).
 * askUser(prompt) -> Promise<boolean> được resolve khi người dùng bấm nút.
 */
let handler = null;

export function onConfirmRequest(fn) {
  handler = fn;
  return () => {
    if (handler === fn) handler = null;
  };
}

export function askUser(prompt, meta = {}) {
  return new Promise((resolve) => {
    if (!handler) {
      // Không có modal (hiếm) -> fallback native confirm, vẫn là người duyệt
      resolve(window.confirm(prompt));
      return;
    }
    handler({ prompt, meta, resolve });
  });
}

/**
 * Human-in-the-loop: thử theo thứ tự
 *  1) client.requestUserInteraction(cb)            – WebMCP spec hiện tại (client truyền vào execute)
 *  2) navigator.modelContext.requestUserInteraction – dạng trên slide 3.2
 *  3) modal của app
 * Trong mọi trường hợp, CHÍNH NGƯỜI DÙNG bấm Xác nhận / Huỷ.
 */
export async function requestHumanConfirmation(client, prompt, meta) {
  if (typeof client?.requestUserInteraction === 'function') {
    return client.requestUserInteraction(() => askUser(prompt, meta));
  }
  const mc = (typeof document !== 'undefined' && document.modelContext) || navigator.modelContext;
  if (typeof mc?.requestUserInteraction === 'function' && !mc.__polyfill) {
    return mc.requestUserInteraction({ type: 'confirm', prompt });
  }
  return askUser(prompt, meta);
}
