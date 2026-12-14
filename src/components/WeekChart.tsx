import { CATEGORIES, type CategoryKey, type Opportunity } from "@/lib/categories";
import { addDays, dayMonth, dayShort, todayISO } from "@/lib/dates";

const LEGEND: CategoryKey[] = ["lomba", "beasiswa", "magang"];

/** Balok deadline 7 hari ke depan, warnanya sesuai kategori. */
export default function WeekChart({ items }: { items: Opportunity[] }) {
  const today = todayISO();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const end = dayMonth(days[6]);
  const start = dayMonth(today);

  return (
    <section className="glass rounded-[28px] p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[17px] font-bold">Deadline 7 hari ke depan</h2>
          <p className="text-[12.5px] font-medium text-muted">
            {start.day} {start.month} sampai {end.day} {end.month}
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
      <div className="mt-4 flex items-end justify-between gap-1">
        {days.map((d, i) => {
          const list = items.filter((it) => it.deadline === d).slice(0, 3);
          return (
            <div key={d} className="flex flex-1 flex-col items-center gap-1.5">
              <div className="flex h-[96px] w-full max-w-[40px] flex-col justify-end gap-1">
                {list.length === 0 ? (
                  <span className="h-7 w-full rounded-[12px] border-2 border-dashed border-black/[.08]" />
                ) : (
                  list.map((it) => (
                    <span
                      key={it.id}
                      title={it.title}
                      className="h-9 w-full rounded-[12px] shadow-[inset_0_-4px_0_rgba(0,0,0,.06)]"
                      style={{ background: CATEGORIES[it.category].front }}
                    />
                  ))
                )}
              </div>
              <span className={`text-[11.5px] font-bold ${i === 0 ? "rounded-full bg-ink px-2 py-0.5 text-white" : "text-muted"}`}>
                {dayShort(d)}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
