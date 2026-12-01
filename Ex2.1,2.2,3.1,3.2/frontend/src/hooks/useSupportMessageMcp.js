import { useEffect } from 'react';
import { registerWebMcpTool } from '../mcp/modelContext.js';
import { sendSupportMessageTool } from '../mcp/sendSupportMessage.js';

/** Đăng ký tool ghi sendSupportMessage khi user đã đăng nhập; gỡ khi unmount/đăng xuất. */
export function useSupportMessageMcp(enabled) {
  useEffect(() => {
    if (!enabled) return;
    return registerWebMcpTool(sendSupportMessageTool);
  }, [enabled]);
}
