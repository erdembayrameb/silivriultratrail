"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import type { CourseAccent, Dictionary } from "@/i18n/dictionary";
import type { Participant } from "@/lib/participants";

const PAGE_SIZE = 20;

// Tailwind sınıfları derleme sırasında taranabilmesi için tam yazılıyor.
const accentFill: Record<CourseAccent, string> = {
  cyan: "bg-sut-cyan",
  green: "bg-sut-green",
  orange: "bg-sut-orange",
};

/**
 * Gösterilecek sayfa numaraları (0'dan başlar); `null` araya giren "…".
 * Yedi sayfayı aşınca ilk, son ve aktifin komşuları kalıyor. Dizi hep yedi
 * elemanlı — sayfa değiştikçe düğmeler yer değiştirmiyor.
 */
function pageItems(current: number, total: number): (number | null)[] {
  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i);

  if (total <= 7) return range(0, total - 1);
  if (current <= 3) return [...range(0, 4), null, total - 1];
  if (current >= total - 4) return [0, null, ...range(total - 5, total - 1)];
  return [0, null, current - 1, current, current + 1, null, total - 1];
}

const buttonBase =
  "flex h-9 min-w-8 items-center justify-center rounded-md px-2 text-sm font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:min-w-9";
const buttonIdle = "text-white/70 hover:bg-white/10 hover:text-white";

/**
 * Parkur tablosu, 20'şer kişilik sayfalarla. Liste derleme anında sayfaya
 * gömülü geliyor; sayfalama tamamen tarayıcıda, ek istek yok.
 */
export function StartListTable({
  participants,
  accent,
  columns,
  pagination,
  navLabel,
}: {
  participants: Participant[];
  accent: CourseAccent;
  columns: Dictionary["startList"]["columns"];
  pagination: Dictionary["startList"]["pagination"];
  navLabel: string;
}) {
  const [page, setPage] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  const pageCount = Math.ceil(participants.length / PAGE_SIZE);
  const start = page * PAGE_SIZE;
  const rows = participants.slice(start, start + PAGE_SIZE);

  function goTo(next: number) {
    setPage(next);

    // Alttaki düğmelerle geçilince yeni sayfa ortadan açılmasın: parkur
    // başlığı sabit menünün altında kaldıysa oraya geri dön.
    const article = root.current?.closest("article");
    if (!article) return;
    const headerOffset =
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
      0;
    if (article.getBoundingClientRect().top < headerOffset) {
      article.scrollIntoView({ block: "start" });
    }
  }

  return (
    <div ref={root}>
      {/* Dar ekranda tablo kendi içinde kaysın; sayfa yatayda kaymasın. */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
          <thead>
            <tr className={`${accentFill[accent]} text-ink-950`}>
              {[
                columns.no,
                columns.name,
                columns.team,
                columns.city,
                columns.category,
              ].map((header) => (
                <th
                  key={header}
                  scope="col"
                  className="px-3 py-3 text-[11px] leading-tight font-bold tracking-[0.1em] uppercase"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((entry, index) => (
              <tr
                key={`${entry.name}-${start + index}`}
                className="border-b border-white/10"
              >
                <th
                  scope="row"
                  className="px-3 py-3 font-bold text-white/45 tabular-nums"
                >
                  {start + index + 1}
                </th>
                <td className="px-3 py-3 font-semibold text-white/90">
                  {entry.name}
                </td>
                <td className="px-3 py-3 text-white/70">
                  {entry.team || "—"}
                </td>
                <td className="px-3 py-3 text-white/70">
                  {entry.city || "—"}
                </td>
                <td className="px-3 py-3 text-white/70">
                  {entry.category || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pageCount > 1 && (
        <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <p className="text-xs font-semibold text-white/45 tabular-nums">
            {start + 1}–{start + rows.length} / {participants.length}
          </p>

          <nav aria-label={navLabel}>
            <ul className="flex flex-wrap items-center justify-center gap-1">
              <li>
                <button
                  type="button"
                  onClick={() => goTo(page - 1)}
                  disabled={page === 0}
                  aria-label={pagination.previous}
                  className={`${buttonBase} ${buttonIdle} disabled:pointer-events-none disabled:opacity-30`}
                >
                  <ChevronLeft aria-hidden className="size-4" />
                </button>
              </li>

              {pageItems(page, pageCount).map((item, index) =>
                item === null ? (
                  <li
                    key={`gap-${index}`}
                    aria-hidden
                    className="w-5 text-center text-sm text-white/35"
                  >
                    …
                  </li>
                ) : (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => goTo(item)}
                      aria-label={`${pagination.page} ${item + 1}`}
                      aria-current={item === page ? "page" : undefined}
                      className={`${buttonBase} ${
                        item === page
                          ? `${accentFill[accent]} text-ink-950`
                          : buttonIdle
                      }`}
                    >
                      {item + 1}
                    </button>
                  </li>
                ),
              )}

              <li>
                <button
                  type="button"
                  onClick={() => goTo(page + 1)}
                  disabled={page === pageCount - 1}
                  aria-label={pagination.next}
                  className={`${buttonBase} ${buttonIdle} disabled:pointer-events-none disabled:opacity-30`}
                >
                  <ChevronRight aria-hidden className="size-4" />
                </button>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </div>
  );
}
