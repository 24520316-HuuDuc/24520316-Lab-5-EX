import { useEffect, useRef, useState } from 'react';
import { Bot, ShieldAlert, Check, X } from 'lucide-react';
import { onConfirmRequest } from '../mcp/confirmBus.js';
import styles from './ConfirmDialog.module.css';

/**
 * Human-in-the-loop modal: native <dialog> (focus trap + Esc sẵn có, WCAG friendly).
 * Nút mặc định được focus là "Huỷ" -> lỡ Enter cũng không gửi.
 */
export default function ConfirmDialog() {
  const dialogRef = useRef(null);
  const [queue, setQueue] = useState([]);
  const current = queue[0];

  useEffect(() => onConfirmRequest((req) => setQueue((q) => [...q, req])), []);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (current && !dlg.open) dlg.showModal();
    if (!current && dlg.open) dlg.close();
  }, [current]);

  function answer(ok) {
    if (!current) return;
    current.resolve(ok);
    console.info(`[webmcp] human ${ok ? 'APPROVED' : 'REJECTED'} ${current.meta?.tool ?? 'action'}`);
    setQueue((q) => q.slice(1));
  }

  const { meta = {}, prompt = '' } = current ?? {};

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-desc"
      onCancel={(e) => {
        e.preventDefault(); // Esc = Huỷ
        answer(false);
      }}
    >
      {current && (
        <div className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-violet-500/20 text-violet-300">
              <Bot aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 id="confirm-title" className="text-lg font-semibold">
                AI agent yêu cầu thực hiện hành động
              </h2>
              <p className="text-sm text-slate-400">
                Tool <code className="text-violet-300">{meta.tool ?? 'unknown'}</code>
                {meta.roomId && (
                  <>
                    {' '}· phòng <code className="text-sky-300">#{meta.roomId}</code>
                  </>
                )}
              </p>
            </div>
          </div>

          <p id="confirm-desc" className="mb-2 text-sm text-slate-300">
            Agent muốn đăng công khai tin nhắn sau dưới tên của bạn:
          </p>
          <blockquote className={`${styles.quote} rounded-lg border-l-4 border-amber-400 bg-slate-800/70 p-3 text-slate-100`}>
            {meta.text ?? prompt}
          </blockquote>

          <p className="mt-3 flex items-start gap-2 text-xs text-amber-300">
            <ShieldAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Đọc kỹ nội dung: agent có thể bị prompt injection. Chỉ xác nhận nếu đây đúng là điều bạn muốn gửi.
          </p>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              autoFocus
              onClick={() => answer(false)}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-600 px-4 font-medium hover:bg-slate-800"
            >
              <X aria-hidden="true" className="size-4" /> Huỷ
            </button>
            <button
              type="button"
              onClick={() => answer(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-amber-400 px-4 font-semibold text-slate-950 hover:bg-amber-300"
            >
              <Check aria-hidden="true" className="size-4" /> Xác nhận gửi
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
