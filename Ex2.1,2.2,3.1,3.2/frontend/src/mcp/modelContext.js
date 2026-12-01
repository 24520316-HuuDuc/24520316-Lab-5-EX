/**
 * Lớp tương thích WebMCP.
 *  - Spec/Chrome mới: document.modelContext.registerTool(tool, { signal }) – gỡ bằng AbortSignal
 *  - Bản trên slide / preview cũ: navigator.modelContext.registerTool(tool) + unregisterTool(name)
 * Hỗ trợ cả hai để code chạy trên mọi bản Chrome có WebMCP.
 */
export function getModelContext() {
  if (typeof document !== 'undefined' && document.modelContext) return document.modelContext;
  if (typeof navigator !== 'undefined' && navigator.modelContext) return navigator.modelContext;
  return null;
}

export function hasWebMcp() {
  return getModelContext() !== null;
}

/** Đăng ký tool, trả về hàm teardown (dùng trong cleanup của useEffect). */
export function registerWebMcpTool(tool) {
  const mc = getModelContext();
  if (!mc) return () => {};

  const controller = new AbortController();
  Promise.resolve()
    .then(() => mc.registerTool(tool, { signal: controller.signal }))
    .catch((err) => console.warn(`[webmcp] registerTool(${tool.name}) failed:`, err));

  return () => {
    controller.abort();
    try {
      mc.unregisterTool?.(tool.name);
    } catch {
      /* đã gỡ bằng signal */
    }
  };
}
