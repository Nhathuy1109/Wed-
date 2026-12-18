import { useEffect, useRef, useState } from "react";
import { Calculator } from "lucide-react";
import { saveGpaCalculation } from "@/lib/library/api";

type CalculatorMessage = {
  source?: unknown;
  type?: unknown;
  payload?: { courses?: unknown; aimMode?: unknown };
};

export function GpaCalculatorTab({onSaved}: {onSaved?:()=>void} = {}) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let alive = true;
    const onMessage = (event: MessageEvent<CalculatorMessage>) => {
      if (event.origin !== window.location.origin || event.source !== frameRef.current?.contentWindow) return;
      const data = event.data;
      if (!data || data.source !== "gpa-calculator" || data.type !== "calculated") return;
      const payload = data.payload;
      if (!payload || !Array.isArray(payload.courses)) return;

      setSaving(true);
      setNotice("Đang lưu lần tính này vào lịch sử tài khoản…");
      void saveGpaCalculation({
        data: {
          courses: payload.courses,
          aimMode: Number(payload.aimMode),
        },
      })
        .then((result) => {
          if (!alive) return;
          const message = result.ok
            ? result.data.gpa === null
              ? "Đã lưu bảng điểm. Hiện chưa đủ dữ liệu để tính GPA."
              : `Đã lưu GPA ${result.data.gpa.toFixed(2).replace(".", ",")} vào lịch sử tài khoản.`
            : result.message;
          setNotice(message);
          if (result.ok) onSaved?.();
          frameRef.current?.contentWindow?.postMessage(
            { source: "gpa-host", type: "saved", ok: result.ok, message },
            window.location.origin,
          );
        })
        .catch(() => {
          if (!alive) return;
          const message = "Không lưu được lịch sử GPA. Vui lòng thử bấm Tính GPA lại.";
          setNotice(message);
          frameRef.current?.contentWindow?.postMessage(
            { source: "gpa-host", type: "saved", ok: false, message },
            window.location.origin,
          );
        })
        .finally(() => {
          if (alive) setSaving(false);
        });
    };
    window.addEventListener("message", onMessage);
    return () => {
      alive = false;
      window.removeEventListener("message", onMessage);
    };
  }, [onSaved]);

  return (
    <section className="space-y-3">
      <div className="rounded-2xl border border-pink-deep bg-pink px-4 py-4">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface text-accent">
            <Calculator aria-hidden="true" className="size-6" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold">Tính GPA</h1>
            <p className="text-xs text-muted">Chỉ tính và lưu lịch sử khi bạn bấm nút Tính GPA.</p>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          Bảng điểm và kết quả được lưu theo tài khoản sau mỗi lần bấm Tính GPA.
        </p>
        {notice ? (
          <p role="status" aria-live="polite" className="mt-2 text-xs font-semibold text-accent-2">
            {saving ? "◌ " : "✓ "}{notice}
          </p>
        ) : null}
      </div>
      <iframe
        ref={frameRef}
        title="Tính GPA"
        src="/tinh-gpa-he-4.html"
        sandbox="allow-scripts allow-same-origin"
        className="h-[calc(100dvh-12rem)] min-h-[760px] w-full rounded-2xl border border-line bg-white"
      />
    </section>
  );
}
