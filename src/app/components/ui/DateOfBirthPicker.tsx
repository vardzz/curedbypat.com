"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

type DateOfBirthPickerProps = {
  id: string;
  value: string; // YYYY-MM-DD or ""
  onChange: (value: string) => void;
  onBlur?: () => void;
  hasError?: boolean;
  describedBy?: string;
};

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

function toDateString(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return "";
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

export function DateOfBirthPicker({
  id,
  value,
  onChange,
  onBlur,
  hasError = false,
  describedBy,
}: DateOfBirthPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"month" | "year" | null>(null);

  const now = useMemo(() => new Date(), []);
  const currentYear = now.getFullYear();
  const todayStr = useMemo(
    () => toDateString(now.getFullYear(), now.getMonth(), now.getDate()),
    [now],
  );

  const [viewYear, setViewYear] = useState(() => {
    if (value) {
      const y = Number(value.split("-")[0]);
      if (y) return y;
    }
    return 2000;
  });
  const [viewMonth, setViewMonth] = useState(() => {
    if (value) {
      const m = Number(value.split("-")[1]);
      if (m >= 1 && m <= 12) return m - 1;
    }
    return 0;
  });

  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = currentYear; y >= 1940; y--) {
      list.push(y);
    }
    return list;
  }, [currentYear]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
        setOpen(false);
        onBlur?.();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (openMenu) {
          setOpenMenu(null);
        } else {
          setOpen(false);
          onBlur?.();
        }
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, openMenu, onBlur]);

  const firstWeekday = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
  const daysInMonth = new Date(
    Date.UTC(viewYear, viewMonth + 1, 0),
  ).getUTCDate();

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      if (viewYear > 1940) {
        setViewYear((y) => y - 1);
        setViewMonth(11);
      }
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      if (viewYear < currentYear) {
        setViewYear((y) => y + 1);
        setViewMonth(0);
      }
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const displayLabel = value ? formatDisplayDate(value) : "";

  return (
    <div ref={containerRef} className="relative mt-1.5">
      <button
        id={id}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-describedby={describedBy}
        className={`bg-surface flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors ${
          hasError
            ? "border-red-700 focus:border-red-700"
            : open
              ? "border-[#3a271c]"
              : "border-[#2b1b12]/15 hover:border-[#2b1b12]/30"
        }`}
      >
        <span className={displayLabel ? "text-[#2b1b12]" : "text-[#8c7a6b]"}>
          {displayLabel || "Select date of birth"}
        </span>
        <CalendarDays
          className="h-4 w-4 shrink-0 text-[#6b5747]"
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Choose date of birth"
          className="absolute bottom-full left-0 z-40 mb-2 w-[290px] rounded-2xl border border-[#2b1b12]/15 bg-[#faf6f0] p-3.5 text-[#2b1b12] shadow-[0_20px_50px_rgba(30,27,24,0.22)] sm:w-[300px]"
        >
          {/* Caption: Prev + Month/Year dropdowns + Next */}
          <div className="flex items-center justify-between gap-1.5">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="bg-surface inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#2b1b12]/12 text-[#2b1b12] transition-colors hover:bg-[#efe5d8]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex flex-1 items-center gap-1.5">
              {/* Custom Month Dropdown */}
              <div className="relative flex-1">
                <button
                  type="button"
                  aria-label="Birth month"
                  aria-haspopup="listbox"
                  aria-expanded={openMenu === "month"}
                  onClick={() =>
                    setOpenMenu((prev) => (prev === "month" ? null : "month"))
                  }
                  className={`bg-surface flex h-8 w-full cursor-pointer items-center justify-between gap-1 rounded-lg border px-2.5 text-xs font-medium text-[#2b1b12] transition-colors ${
                    openMenu === "month"
                      ? "border-[#3a271c] ring-2 ring-[#3a271c]/15"
                      : "border-[#2b1b12]/15 hover:border-[#2b1b12]/35"
                  }`}
                >
                  <span className="truncate">{MONTHS[viewMonth]}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 shrink-0 text-[#6b5747] transition-transform duration-200 ${
                      openMenu === "month" ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {openMenu === "month" ? (
                  <ul
                    role="listbox"
                    aria-label="Select birth month"
                    className="absolute left-0 z-50 mt-1.5 max-h-52 w-36 overflow-auto rounded-2xl border border-[#2b1b12]/12 bg-[#faf6f0] p-1.5 shadow-[0_16px_40px_rgba(30,27,24,0.18)]"
                  >
                    {MONTHS.map((m, idx) => {
                      const isSelected = idx === viewMonth;
                      return (
                        <li
                          key={m}
                          role="option"
                          aria-selected={isSelected}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setViewMonth(idx);
                              setOpenMenu(null);
                            }}
                            className={`flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors ${
                              isSelected
                                ? "bg-[#3a271c] font-semibold text-[#faf7f4]"
                                : "text-[#2b1b12] hover:bg-[#efe5d8]"
                            }`}
                          >
                            <Check
                              aria-hidden="true"
                              className={`h-3 w-3 shrink-0 ${
                                isSelected ? "opacity-100" : "opacity-0"
                              }`}
                            />
                            <span className="truncate">{m}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>

              {/* Custom Year Dropdown */}
              <div className="relative w-[78px]">
                <button
                  type="button"
                  aria-label="Birth year"
                  aria-haspopup="listbox"
                  aria-expanded={openMenu === "year"}
                  onClick={() =>
                    setOpenMenu((prev) => (prev === "year" ? null : "year"))
                  }
                  className={`bg-surface flex h-8 w-full cursor-pointer items-center justify-between gap-1 rounded-lg border px-2.5 text-xs font-medium text-[#2b1b12] transition-colors ${
                    openMenu === "year"
                      ? "border-[#3a271c] ring-2 ring-[#3a271c]/15"
                      : "border-[#2b1b12]/15 hover:border-[#2b1b12]/35"
                  }`}
                >
                  <span>{viewYear}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 shrink-0 text-[#6b5747] transition-transform duration-200 ${
                      openMenu === "year" ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {openMenu === "year" ? (
                  <ul
                    role="listbox"
                    aria-label="Select birth year"
                    className="absolute right-0 z-50 mt-1.5 max-h-52 w-24 overflow-auto rounded-2xl border border-[#2b1b12]/12 bg-[#faf6f0] p-1.5 shadow-[0_16px_40px_rgba(30,27,24,0.18)]"
                  >
                    {years.map((y) => {
                      const isSelected = y === viewYear;
                      return (
                        <li
                          key={y}
                          role="option"
                          aria-selected={isSelected}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setViewYear(y);
                              setOpenMenu(null);
                            }}
                            className={`flex w-full cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors ${
                              isSelected
                                ? "bg-[#3a271c] font-semibold text-[#faf7f4]"
                                : "text-[#2b1b12] hover:bg-[#efe5d8]"
                            }`}
                          >
                            <Check
                              aria-hidden="true"
                              className={`h-3 w-3 shrink-0 ${
                                isSelected ? "opacity-100" : "opacity-0"
                              }`}
                            />
                            <span>{y}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="bg-surface inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#2b1b12]/12 text-[#2b1b12] transition-colors hover:bg-[#efe5d8]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="mt-3 grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="py-1 text-[11px] font-medium text-[#6b5747]"
              >
                {day}
              </span>
            ))}

            {Array.from({ length: firstWeekday }).map((_, i) => (
              <span key={`empty-${i}`} aria-hidden="true" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const dateStr = toDateString(viewYear, viewMonth, dayNum);
              const isFuture = dateStr > todayStr;
              const isSelected = dateStr === value;

              return (
                <button
                  key={dateStr}
                  type="button"
                  disabled={isFuture}
                  onClick={() => {
                    onChange(dateStr);
                    setOpen(false);
                  }}
                  aria-pressed={isSelected}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                    isSelected
                      ? "cursor-pointer bg-[#3a271c] font-semibold text-[#faf7f4]"
                      : isFuture
                        ? "cursor-not-allowed text-[#6b5747]/35"
                        : "cursor-pointer text-[#2b1b12] hover:bg-[#efe5d8]"
                  }`}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
