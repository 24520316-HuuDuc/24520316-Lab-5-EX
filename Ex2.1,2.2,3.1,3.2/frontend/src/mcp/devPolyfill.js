/**
 * DEV ONLY – WebMCP polyfill + "Agent Simulator".
 * Chrome ổn định hiện chưa bật WebMCP mặc định, nên để demo/test Sprint 3 ta
 * cài một modelContext tối giản (chỉ khi trình duyệt CHƯA có bản native).
 * Có native (Chrome bật flag WebMCP) -> polyfill tự bỏ qua, dùng bản thật.
 */
export function installWebMcpPolyfill() {
  if (document.modelContext || navigator.modelContext) return null;

  const tools = new Map();
  const listeners = new Set();
  const emit = () => listeners.forEach((fn) => fn());

  const modelContext = {
    __polyfill: true,
    registerTool(tool, { signal } = {}) {
      if (!tool?.name || !tool?.description) throw new TypeError('Tool needs name + description');
      if (signal?.aborted) return;
      if (tools.has(tool.name)) throw new Error(`Tool "${tool.name}" already registered`);
      tools.set(tool.name, tool);
      emit();
      signal?.addEventListener(
        'abort',
        () => {
          if (tools.get(tool.name) === tool) {
            tools.delete(tool.name);
            emit();
          }
        },
        { once: true }
      );
    },
    unregisterTool(name) {
      if (tools.delete(name)) emit();
    },
    getTools() {
      return [...tools.values()].map(({ execute, ...meta }) => meta);
    },
    /** Agent gọi tool. client.requestUserInteraction để tool xin người dùng duyệt. */
    async executeTool(name, input) {
      const tool = tools.get(name);
      if (!tool) throw new Error(`Unknown tool "${name}"`);
      const client = { requestUserInteraction: async (callback) => callback() };
      return tool.execute(input ?? {}, client);
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };

  Object.defineProperty(document, 'modelContext', { value: modelContext, configurable: true });
  Object.defineProperty(navigator, 'modelContext', { value: modelContext, configurable: true });
  console.info('[webmcp] native API not found -> dev polyfill installed (Agent Simulator enabled)');
  return modelContext;
}
