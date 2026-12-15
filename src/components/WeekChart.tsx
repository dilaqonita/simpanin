import { CATEGORIES, type CategoryKey, type Opportunity } from "@/lib/categories";
import { addDays, dayMonth, dayShort, todayISO } from "@/lib/dates";

const LEGEND: CategoryKey[] = ["lomba", "beasiswa", "magang"];

/** 7 hari ke depan: nama hari, tanggal, dan balok deadline sesuai kategori. */
export default function WeekChart({ items }: { items: Opportunity[] }) {
  const today = todayISO();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const start = dayMonth(today);
  const end = dayMonth(days[6]);
  const total = items.filter((it) => it.deadline && it.deadline >= today && it.deadline <= days[6]).length;

  return (
    <section className="glass rounded-[28px] p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[17px] font-bold">7 hari ke depan</h2>
          <p className="text-[12.5px] font-medium text-muted">
            {start.day} {start.month} sampai {end.day} {end.month} · {total} deadline
          </p>
        </div>
        <div className="flex gap-3 text-[11.5px] font-semibold text-muted">
          {LEGEND.map((k) => (
            <span key={k} className="flex items-center gap-1">
              <span className="size-2.5 rounded-full" style={{ background: CATEGORIES[k].front }} />
              {CATEGORIES[k].label}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1">
        {days.map((d, i) => {
          const list = items.filter((it) => it.deadline === d).slice(0, 3);
          const { day } = dayMonth(d);
          return (
            <div key={d} className="flex flex-col items-center">
              <span className="text-[11.5px] font-semibold text-muted">{dayShort(d)}</span>
              <span
                className={`mt-1 grid size-9 place-items-center rounded-full text-[15px] font-bold ${i === 0 ? "bg-ink text-white" : ""}`}
              >
                {day}
              </span>
              <div className="mt-2 flex h-[78px] w-full max-w-[38px] flex-col justify-end gap-1">
                {list.length === 0 ? (
                  <span className="h-6 w-full rounded-[10px] border-2 border-dashed border-black/[.08]" />
                ) : (
                  list.map((it) => (
                    <span
                      key={it.id}
                      title={it.title}
                      className="h-8 w-full rounded-[10px] shadow-[inset_0_-4px_0_rgba(0,0,0,.06)]"
                      style={{ background: CATEGORIES[it.category].front }}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
