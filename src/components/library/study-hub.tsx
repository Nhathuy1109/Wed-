import { useEffect, useState } from "react";
import { BookOpen, CheckCircle2, Clock3, Download, FileText, History, RefreshCw } from "lucide-react";
import { listMyHistory } from "@/lib/library/api";
import type { ActivityHistory } from "@/lib/library/ids";

function historyLabel(kind: ActivityHistory["kind"]): string {
  if (kind === "view") return "Đã đọc tài liệu";
  if (kind === "download") return "Đã tải tài liệu";
  if (kind === "attempt") return "Đã mở đề thực hành";
  return "Đã hoàn thành bài trắc nghiệm";
}

function dateLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  }).format(date);
}

export function StudyHub({ onOpenDocument }: { onOpenDocument: (id: string) => void }) {
  const [history, setHistory] = useState<ActivityHistory[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    setHistoryLoading(true);
    setHistoryError("");
    listMyHistory()
      .then((result) => {
        if (!alive) return;
        if (!result.ok) setHistoryError(result.message);
        else setHistory(result.data);
      })
      .catch(() => { if (alive) setHistoryError("Không tải được lịch sử. Hãy thử tải lại."); })
      .finally(() => { if (alive) setHistoryLoading(false); });
    return () => { alive = false; };
  }, [version]);

  return (
    <section className="space-y-4">
      <header className="rounded-3xl border border-pink-deep bg-gradient-to-br from-pink via-surface to-blue p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface text-accent shadow-sm"><History className="size-6" /></span>
          <div>
            <p className="text-xs font-black tracking-[.16em] text-accent">STUDY HISTORY</p>
            <h1 className="text-2xl font-black tracking-tight">Lịch sử học tập</h1>
          </div>
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">Xem lại những tài liệu đã mở, file đã tải và kết quả các lần làm đề của bạn.</p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><h2 className="text-xl font-extrabold">Hoạt động gần đây</h2><p className="text-sm text-muted">Tối đa 60 hoạt động mới nhất trên tài khoản của bạn.</p></div>
        <button type="button" onClick={() => setVersion((current) => current + 1)} disabled={historyLoading} className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-bold disabled:opacity-50">
          <RefreshCw className={`size-4 ${historyLoading ? "animate-spin" : ""}`} /> Làm mới
        </button>
      </div>
      {historyError ? <p role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">{historyError}</p> : null}
      {historyLoading && !history.length ? <p className="rounded-2xl border border-line bg-surface px-4 py-8 text-center text-sm text-muted">Đang tải lịch sử…</p> : null}
      {!historyLoading && !history.length && !historyError ? <div className="rounded-2xl border border-dashed border-line bg-surface px-5 py-10 text-center"><Clock3 className="mx-auto size-8 text-muted" /><p className="mt-2 font-bold">Chưa có hoạt động</p><p className="mt-1 text-sm text-muted">Khi bạn đọc tài liệu, tải file hoặc làm đề, lịch sử sẽ xuất hiện ở đây.</p></div> : null}
      <ol className="space-y-2">
        {history.map((item) => {
          const Icon = item.kind === "download" ? Download : item.kind === "quiz_result" ? CheckCircle2 : item.kind === "attempt" ? BookOpen : FileText;
          return <li key={item.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 sm:p-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue text-accent-2"><Icon className="size-5" /></span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{item.documentName}</p>
              <p className="text-xs text-muted">{item.subjectName} · {historyLabel(item.kind)}</p>
              {item.kind === "quiz_result" && item.score !== undefined && item.total ? <p className="mt-0.5 text-xs font-bold text-accent-2">Kết quả: {item.score}/{item.total} ({Math.round(item.score / item.total * 100)}%)</p> : null}
              <p className="mt-1 text-[11px] text-muted">{dateLabel(item.createdAt)}</p>
            </div>
            <button type="button" onClick={() => onOpenDocument(item.documentId)} className="h-9 shrink-0 rounded-full border border-line px-3 text-xs font-bold text-accent-2">Mở lại</button>
          </li>;
        })}
      </ol>
    </section>
  );
}
