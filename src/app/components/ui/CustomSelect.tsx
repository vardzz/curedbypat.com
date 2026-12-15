"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export type SelectOption = {
  value: string;
  label: string;
  hint?: string;
};

type CustomSelectProps = {
  label: string;
  value: string;
  options: SelectOption[];
  disabled?: boolean;
  onChange: (value: string) => void;
};

export function CustomSelect({
  label,
  value,
  options,
  disabled = false,
  onChange,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const listboxId = useId();

  const selected = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <span
        id={labelId}
        className="block text-[11px] font-semibold tracking-[0.16em] text-[#6b5747] uppercase"
      >
        {label}
      </span>

      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-labelledby={labelId}
        aria-controls={listboxId}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`mt-1.5 flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border bg-surface px-3.5 py-2.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
          isOpen
            ? "border-[#3a271c] ring-2 ring-[#3a271c]/15"
            : "border-[#2b1b12]/15 hover:border-[#2b1b12]/35"
        }`}
      >
        <span className="truncate font-medium text-[#2b1b12]">
          {selected?.label}
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {selected?.hint ? (
            <span className="text-xs font-medium text-[#7a4e36]">
              {selected.hint}
            </span>
          ) : null}
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 text-[#6b5747] transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      {isOpen && !disabled ? (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          className="absolute z-30 mt-2 max-h-64 w-full overflow-auto rounded-2xl border border-[#2b1b12]/12 bg-[#faf6f0] p-1.5 shadow-[0_16px_40px_rgba(30,27,24,0.16)]"
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <li
                key={option.value}
                role="option"
                aria-selected={isSelected}
              >
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                    isSelected
                      ? "bg-[#3a271c] font-semibold text-[#faf7f4]"
                      : "text-[#2b1b12] hover:bg-[#efe5d8]"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Check
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isSelected ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    <span className="truncate">{option.label}</span>
                  </span>
                  {option.hint ? (
                    <span
                      className={`shrink-0 text-xs ${
                        isSelected ? "text-[#faf7f4]/80" : "text-[#6b5747]"
                      }`}
                    >
                      {option.hint}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
