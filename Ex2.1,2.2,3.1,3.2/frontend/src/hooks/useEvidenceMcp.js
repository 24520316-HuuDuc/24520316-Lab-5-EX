import { useEffect } from 'react';
import { queryClips } from '../api/client.js';
import { getModelContext } from '../mcp/modelContext.js';

/**
 * Ex 3.1 – Expose React tool cho browser AI agent qua WebMCP.
 * Read-only (readOnlyHint: true) và teardown khi unmount.
 */
export function useEvidenceMcp() {
  useEffect(() => {
    const modelContext = getModelContext(); // document.modelContext ?? navigator.modelContext
    if (!modelContext) return;

    const controller = new AbortController();
    const warn = (err) => console.warn('[webmcp] searchEvidenceClips:', err);

    try {
      const pending = modelContext.registerTool(
        {
          name: 'searchEvidenceClips',
          description: 'Query FPS telemetry and handcam clips by player',
          inputSchema: {
            type: 'object',
            properties: { player: { type: 'string', description: 'Player handle, e.g. "nova"' } },
          },
          annotations: { readOnlyHint: true },
          execute: async ({ player } = {}) => queryClips(player),
        },
        { signal: controller.signal }
      );
      pending?.catch?.(warn); // bản native trả về Promise
    } catch (err) {
      warn(err);
    }

    return () => {
      controller.abort();                                   // spec mới: gỡ bằng AbortSignal
      modelContext.unregisterTool?.('searchEvidenceClips'); // dạng trên slide
    };
  }, []);
}
