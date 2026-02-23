import { useState, useRef, useEffect, CSSProperties } from "react";

export const MONTHS_IT = [
  "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
  "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre",
];

export const MONTHS_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const MONTH_IDS = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

const PRICE_COLORS: Record<string, { bg: string; text: string }> = {
  selected: { bg: "#1d4ed8", text: "white" },
  range: { bg: "#dbeafe", text: "#1e3a8a" },
};

// ─── Helper: Generate label from date state ──────────────────────────────────

export function getDateLabel(
  dateMode: "flexible" | "specific",
  startDate: string,
  endDate: string,
  specificStartDate: Date | undefined,
  specificEndDate: Date | undefined,
  language: "it" | "en" = "it"
): string {
  const months = language === "it" ? MONTHS_IT : MONTHS_EN;

  if (dateMode === "flexible") {
    const s = months[MONTH_IDS.indexOf(startDate)] ?? startDate;
    const e = months[MONTH_IDS.indexOf(endDate)] ?? endDate;
    return `${s} → ${e}`;
  }

  const fmt = (d: Date | undefined) =>
    d ? `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}` : "—";
  return `${fmt(specificStartDate)} → ${fmt(specificEndDate)}`;
}

// ─── CalendarMonth ────────────────────────────────────────────────────────────

interface CalendarMonthProps {
  year: number;
  month: number;
  selectedStart: Date | undefined;
  selectedEnd: Date | undefined;
  hoverDate: Date | null;
  onSelectDate: (date: Date) => void;
  onHoverDate: (date: Date) => void;
  language: "it" | "en";
}

function CalendarMonth({
  year,
  month,
  selectedStart,
  selectedEnd,
  hoverDate,
  onSelectDate,
  onHoverDate,
  language,
}: CalendarMonthProps) {
  const months = language === "it" ? MONTHS_IT : MONTHS_EN;
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDow = firstDay.getDay();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days: (Date | null)[] = [];
  for (let i = 0; i < startDow; i++) days.push(null);
  for (let d = 1; d <= lastDay.getDate(); d++) {
    days.push(new Date(year, month, d));
  }

  const isInRange = (date: Date): boolean => {
    if (!selectedStart) return false;
    const end = selectedEnd ?? hoverDate;
    if (!end) return false;
    const [a, b] = selectedStart < end ? [selectedStart, end] : [end, selectedStart];
    return date > a && date < b;
  };

  const isSelected = (date: Date): boolean =>
    (!!selectedStart && date.getTime() === selectedStart.getTime()) ||
    (!!selectedEnd && date.getTime() === selectedEnd.getTime());

  const dowLabels =
    language === "it"
      ? ["Do", "Lu", "Ma", "Me", "Gi", "Ve", "Sa"]
      : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <div style={{ flex: 1, minWidth: 260 }}>
      <h3
        style={{
          textAlign: "center",
          fontWeight: 700,
          fontSize: 15,
          marginBottom: 10,
          color: "#111827",
        }}
      >
        {months[month]} {year}
      </h3>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2 }}>
        {dowLabels.map((d) => (
          <div
            key={d}
            style={{
              textAlign: "center",
              fontSize: 11,
              fontWeight: 600,
              color: "#9ca3af",
              paddingBottom: 6,
            }}
          >
            {d}
          </div>
        ))}

        {days.map((date, i) => {
          if (!date) return <div key={`e-${i}`} />;

          const isPast = date < today;
          const sel = isSelected(date);
          const inRange = isInRange(date);

          let bg = "transparent";
          let color = isPast ? "#d1d5db" : "#111827";
          let fontWeight: number = 500;
          let borderRadius = "50%";

          if (sel) {
            bg = PRICE_COLORS.selected.bg;
            color = "white";
            fontWeight = 700;
          } else if (inRange) {
            bg = PRICE_COLORS.range.bg;
            color = PRICE_COLORS.range.text;
            borderRadius = "0";
          }

          return (
            <div
              key={i}
              onClick={() => !isPast && onSelectDate(date)}
              onMouseEnter={() => !isPast && onHoverDate(date)}
              style={{
                textAlign: "center",
                padding: "8px 2px",
                borderRadius,
                background: bg,
                color,
                fontWeight,
                fontSize: 13,
                cursor: isPast ? "default" : "pointer",
                opacity: isPast ? 0.35 : 1,
                transition: "opacity 0.1s",
              }}
            >
              {date.getDate()}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── DateSelectorModal: Controlled component (no internal open state) ─────────

export interface DateSelectorModalProps {
  language?: "it" | "en";
  open: boolean;
  onClose: () => void;
  dateMode: "flexible" | "specific";
  setDateMode: (mode: "flexible" | "specific") => void;
  startDate: string;
  setStartDate: (month: string) => void;
  endDate: string;
  setEndDate: (month: string) => void;
  specificStartDate: Date | undefined;
  setSpecificStartDate: (date: Date | undefined) => void;
  specificEndDate: Date | undefined;
  setSpecificEndDate: (date: Date | undefined) => void;
  /** When true, covers the full screen (for mobile) */
  fullScreen?: boolean;
}

export default function DateSelectorModal({
  language = "it",
  open,
  onClose,
  dateMode,
  setDateMode,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  specificStartDate,
  setSpecificStartDate,
  specificEndDate,
  setSpecificEndDate,
  fullScreen = false,
}: DateSelectorModalProps) {
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const [calendarOffset, setCalendarOffset] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  const months = language === "it" ? MONTHS_IT : MONTHS_EN;

  // Close on outside click — note the backdrop in Booking.tsx also handles this,
  // but keep this as a fallback for when the modal is used standalone.
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    if (open) {
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }
  }, [open, onClose]);

  const handleSelectDate = (date: Date) => {
    if (!specificStartDate || (specificStartDate && specificEndDate)) {
      setSpecificStartDate(date);
      setSpecificEndDate(undefined);
      setHoverDate(null);
    } else {
      if (date < specificStartDate) {
        setSpecificEndDate(specificStartDate);
        setSpecificStartDate(date);
      } else {
        setSpecificEndDate(date);
      }
    }
  };

  const rangeLabel = (): string => {
    if (specificStartDate && specificEndDate) {
      const fmt = (d: Date) => `${d.getDate()}/${d.getMonth() + 1}`;
      return `${fmt(specificStartDate)} → ${fmt(specificEndDate)}/${specificEndDate.getFullYear()}`;
    }
    if (specificStartDate)
      return language === "it" ? "Seleziona data di ritorno" : "Select return date";
    return language === "it" ? "Seleziona data di partenza" : "Select departure date";
  };

  const today = new Date();
  const leftMonth = ((today.getMonth() + calendarOffset) % 12 + 12) % 12;
  const leftYear =
    today.getFullYear() + Math.floor((today.getMonth() + calendarOffset) / 12);
  const rightMonthRaw = (leftMonth + 1) % 12;
  const rightYear = leftMonth === 11 ? leftYear + 1 : leftYear;

  if (!open) return null;

  const containerStyle: CSSProperties = fullScreen
    ? {
        position: "fixed",
        inset: 0,
        background: "white",
        borderRadius: 0,
        boxShadow: "none",
        padding: "20px 16px 32px",
        zIndex: 99999,
        overflowY: "auto",
        animation: "dsSlideUp 0.25s ease",
        display: "flex",
        flexDirection: "column",
      }
    : {
        position: "absolute",
        top: "calc(100% + 8px)",
        left: "50%",
        transform: "translateX(-50%)",
        background: "white",
        borderRadius: 20,
        boxShadow: "0 20px 60px rgba(0,0,0,0.18), 0 4px 16px rgba(0,0,0,0.08)",
        padding: "20px 24px 24px",
        zIndex: 99999,
        width: "min(700px, calc(100vw - 32px))",
        animation: "dsDropIn 0.2s ease",
      };

  return (
    <div
      ref={ref}
      style={containerStyle}
    >
      <style>{`
        @keyframes dsDropIn {
          from { opacity: 0; transform: translateX(-50%) translateY(-8px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        @keyframes dsSlideUp {
          from { opacity: 0; transform: translateY(100%); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      {fullScreen && (
        <button
          onClick={onClose}
          style={{
            alignSelf: "flex-end",
            background: "none",
            border: "none",
            fontSize: 28,
            lineHeight: 1,
            color: "#6b7280",
            cursor: "pointer",
            marginBottom: 8,
            padding: "0 4px",
          }}
          aria-label="Close"
        >
          ×
        </button>
      )}

      {/* Header row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        {/* Mode toggle */}
        <div
          style={{
            display: "flex",
            background: "#f3f4f6",
            borderRadius: 12,
            padding: 3,
          }}
        >
          {(["flexible", "specific"] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setDateMode(mode)}
              style={{
                padding: "7px 16px",
                borderRadius: 10,
                border: "none",
                cursor: "pointer",
                fontWeight: 700,
                fontSize: 13,
                background: dateMode === mode ? "#111827" : "transparent",
                color: dateMode === mode ? "white" : "#6b7280",
                transition: "all 0.2s",
              }}
            >
              {mode === "flexible"
                ? language === "it"
                  ? "Date flessibili"
                  : "Flexible dates"
                : language === "it"
                ? "Date specifiche"
                : "Specific dates"}
            </button>
          ))}
        </div>
      </div>

      {/* ── FLEXIBLE: month grids ── */}
      {dateMode === "flexible" && (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          {/* From */}
          <div style={{ flex: 1, minWidth: 200 }}>
            <p
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "#6b7280",
                textTransform: "uppercase",
                letterSpacing: 1,
                marginBottom: 8,
              }}
            >
              {language === "it" ? "Da" : "From"}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
              {MONTH_IDS.map((id, i) => (
                <button
                  key={id}
                  onClick={() => setStartDate(id)}
                  style={{
                    padding: "8px 4px",
                    borderRadius: 10,
                    border: startDate === id ? "2px solid #f97316" : "1.5px solid #e5e7eb",
                    background: startDate === id ? "#fff7ed" : "white",
                    color: startDate === id ? "#f97316" : "#374151",
                    fontWeight: startDate === id ? 700 : 500,
                    fontSize: 12,
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  {months[i].slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              width: 1,
              background: "#f3f4f6",
              alignSelf: "stretch",
              margin: "0 4px",
            }}
          />

          {/* To */}
          <div style={{ flex: 1, minWidth: 200 }}>
            <p
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "#6b7280",
                textTransform: "uppercase",
                letterSpacing: 1,
                marginBottom: 8,
              }}
            >
              {language === "it" ? "A" : "To"}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
              {MONTH_IDS.map((id, i) => (
                <button
                  key={id}
                  onClick={() => setEndDate(id)}
                  style={{
                    padding: "8px 4px",
                    borderRadius: 10,
                    border: endDate === id ? "2px solid #1d4ed8" : "1.5px solid #e5e7eb",
                    background: endDate === id ? "#eff6ff" : "white",
                    color: endDate === id ? "#1d4ed8" : "#374151",
                    fontWeight: endDate === id ? 700 : 500,
                    fontSize: 12,
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  {months[i].slice(0, 3)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── SPECIFIC: double calendar ── */}
      {dateMode === "specific" && (
        <>
          {/* Navigation row */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
            }}
          >
            <button
              onClick={() => setCalendarOffset((o) => o - 1)}
              style={{
                background: "none",
                border: "1.5px solid #e5e7eb",
                borderRadius: 10,
                padding: "5px 12px",
                cursor: "pointer",
                color: "#374151",
                fontSize: 16,
              }}
            >
              ‹
            </button>
            <span style={{ fontSize: 12, color: "#9ca3af", fontWeight: 500 }}>
              {rangeLabel()}
            </span>
            <button
              onClick={() => setCalendarOffset((o) => o + 1)}
              style={{
                background: "none",
                border: "1.5px solid #e5e7eb",
                borderRadius: 10,
                padding: "5px 12px",
                cursor: "pointer",
                color: "#374151",
                fontSize: 16,
              }}
            >
              ›
            </button>
          </div>

          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            <CalendarMonth
              year={leftYear}
              month={leftMonth}
              selectedStart={specificStartDate}
              selectedEnd={specificEndDate}
              hoverDate={hoverDate}
              onSelectDate={handleSelectDate}
              onHoverDate={setHoverDate}
              language={language}
            />
            <div style={{ width: 1, background: "#f3f4f6", alignSelf: "stretch" }} />
            <CalendarMonth
              year={rightYear}
              month={rightMonthRaw}
              selectedStart={specificStartDate}
              selectedEnd={specificEndDate}
              hoverDate={hoverDate}
              onSelectDate={handleSelectDate}
              onHoverDate={setHoverDate}
              language={language}
            />
          </div>
        </>
      )}

      {/* Apply */}
      <div style={{ marginTop: 20, display: "flex", justifyContent: "flex-end" }}>
        <button
          onClick={onClose}
          style={{
            background: "#f97316",
            color: "white",
            border: "none",
            borderRadius: 12,
            padding: "10px 28px",
            fontWeight: 700,
            fontSize: 14,
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(249,115,22,0.35)",
            transition: "background 0.2s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "#ea6c0a")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "#f97316")}
        >
          {language === "it" ? "Applica" : "Apply"}
        </button>
      </div>
    </div>
  );
}