import { useEffect, useState } from "react";
import { ArrowLeft, Calculator, ChevronDown, Clock3, RefreshCw } from "lucide-react";
import { listGpaHistory, listParticipants } from "@/lib/library/api";
import type { Participant } from "@/lib/library/ids";

type CourseRecord = {
  courseNo: number;
  credits: string;
  midterm: string;
  final: string;
  midtermWeight: string;
  courseGrade: number | null;
  letterGrade: string;
  gpa4: number | null;
  status: string;
};

type HistoryRecord = {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  gpa: number | null;
  classification: string;
  totalCredits: number;
  completedCredits: number;
  aimMode: number;
  courses: CourseRecord[];
  createdAt: string;
};

function dateLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  }).format(date);
}

function numberLabel(value: number | null) {
  return value === null ? "–" : value.toFixed(2).replace(".", ",");
}

export function GpaHistoryPanel({ onBack }: { onBack: () => void }) {
  const [people, setPeople] = useState<Participant[]>([]);
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [peopleLoading, setPeopleLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    listParticipants()
      .then((result) => {
        if (!alive) return;
        if (result.ok) setPeople(result.data.filter((person) => person.role === "user"));
        else setError(result.message);
      })
      .catch(() => { if (alive) setError("Không tải được danh sách tài khoản."); })
      .finally(() => { if (alive) setPeopleLoading(false); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    listGpaHistory({ data: { userId: selectedUser } })
      .then((result) => {
        if (!alive) return;
        if (result.ok) setRecords(result.data as HistoryRecord[]);
        else setError(result.message);
      })
      .catch(() => { if (alive) setError("Không tải được lịch sử GPA."); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [selectedUser, version]);

  return (
    <section className="space-y-4">
      <button type="button" className="inline-flex h-11 items-center gap-1 text-sm font-semibold text-accent-2" onClick={onBack}>
        <ArrowLeft aria-hidden="true" className="size-4" /> Quay lại
      </button>
      <div>
        <h1 className="text-2xl font-extrabold">Lịch sử tính GPA</h1>
        <p className="mt-1 text-sm text-muted">Các lần User bấm Tính GPA, gồm kết quả và bảng điểm được gửi ở lần đó.</p>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-3">
        <label htmlFor="gpa-user-filter" className="mb-1 block text-sm font-bold">Lọc theo tài khoản</label>
        <div className="relative">
          <select
            id="gpa-user-filter"
            value={selectedUser}
            onChange={(event) => setSelectedUser(event.target.value)}
            disabled={peopleLoading}
            className="h-12 w-full appearance-none rounded-xl border border-line bg-bg px-3 pr-10 text-sm"
          >
            <option value="">Tất cả người dùng</option>
            {people.map((person) => (
              <option key={person.userId} value={person.userId}>{person.displayName} (@{person.username})</option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-3.5 right-3 size-4 text-muted" />
        </div>
        <button type="button" onClick={() => setVersion((value) => value + 1)} disabled={loading} className="mt-2 inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold disabled:opacity-50">
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} /> Làm mới
        </button>
      </div>

      {error ? <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</p> : null}
      {loading ? <p className="rounded-2xl border border-line bg-surface px-4 py-8 text-center text-sm text-muted">Đang tải lịch sử…</p> : null}
      {!loading && !records.length && !error ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-5 py-10 text-center">
          <Calculator aria-hidden="true" className="mx-auto size-8 text-muted" />
          <p className="mt-2 font-bold">Chưa có lịch sử GPA</p>
          <p className="mt-1 text-sm text-muted">Các bản ghi sẽ xuất hiện sau khi User bấm Tính GPA.</p>
        </div>
      ) : null}

      <ol className="space-y-3">
        {records.map((record) => (
          <li key={record.id} className="rounded-2xl border border-line bg-surface p-3 sm:p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-bold break-words">{record.displayName} <span className="font-normal text-muted">(@{record.username})</span></p>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted"><Clock3 className="size-3.5" /> {dateLabel(record.createdAt)}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black tabular-nums">{numberLabel(record.gpa)}</p>
                <p className="text-xs font-semibold text-accent-2">{record.classification}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
              <span>Tín chỉ đã tính: {record.completedCredits}</span>
              <span>Tổng tín chỉ nhập: {record.totalCredits}</span>
              {record.aimMode > 0 ? <span>AIM: {record.aimMode.toFixed(1).replace(".", ",")}</span> : null}
            </div>
            <details className="mt-3 border-t border-line pt-3">
              <summary className="cursor-pointer list-none text-sm font-bold text-accent-2">
                Xem bảng điểm {record.courses.length} học phần
              </summary>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-muted">
                      <th className="px-2 py-2">HP</th><th className="px-2 py-2">TC</th><th className="px-2 py-2">GK</th>
                      <th className="px-2 py-2">CK</th><th className="px-2 py-2">%GK</th><th className="px-2 py-2">Điểm HP</th>
                      <th className="px-2 py-2">Điểm chữ</th><th className="px-2 py-2">Hệ 4</th><th className="px-2 py-2">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {record.courses.map((course) => (
                      <tr key={course.courseNo} className="border-b border-line/70 last:border-0">
                        <td className="px-2 py-2">{course.courseNo}</td>
                        <td className="px-2 py-2">{course.credits || "–"}</td>
                        <td className="px-2 py-2">{course.midterm || "–"}</td>
                        <td className="px-2 py-2">{course.final || "–"}</td>
                        <td className="px-2 py-2">{course.midtermWeight || "–"}</td>
                        <td className="px-2 py-2">{course.courseGrade === null ? "–" : course.courseGrade.toFixed(1).replace(".", ",")}</td>
                        <td className="px-2 py-2">{course.letterGrade || "–"}</td>
                        <td className="px-2 py-2">{numberLabel(course.gpa4)}</td>
                        <td className="px-2 py-2">{course.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}
