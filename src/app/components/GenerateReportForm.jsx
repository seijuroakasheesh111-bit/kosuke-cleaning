"use client";

import { useState } from "react";
import { FileBarChart2, ChevronRight } from "lucide-react";

export default function GenerateReportForm() {
  const now = new Date();

  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  function handleGenerate() {
    window.open(
      `/api/admin/report/monthly/pdf?year=${year}&month=${month}`,
      "_blank"
    );
  }

  return (
    <div className="action-card report">
      {/* Icon */}
      <div className="action-icon">
        <FileBarChart2 size={28} />
      </div>

      {/* Content */}
      <div className="action-content">
        <h3>Generate Report</h3>

        <div className="report-fields">
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(0, i).toLocaleString("default", { month: "long" })}
              </option>
            ))}
          </select>

          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {Array.from({ length: 5 }, (_, i) => {
              const y = now.getFullYear() - i;
              return (
                <option key={y} value={y}>
                  {y}
                </option>
              );
            })}
          </select>
        </div>

        <button
          type="button"
          className="generate-btn"
          onClick={handleGenerate}
        >
          Generate PDF
        </button>
      </div>

      {/* Arrow */}
      <div className="action-arrow">
        <ChevronRight size={20} />
      </div>

      <style jsx>{`
        .report-fields {
          display: flex;
          gap: 0.5rem;
          margin: 0.5rem 0 0.75rem;
        }

        .report-fields select {
          flex: 1;
          padding: 0.4rem 0.6rem;
          border-radius: 6px;
          border: 1px solid var(--border-color, #d1d5db);
          background: inherit;
          color: inherit;
          font-size: 0.95rem;
        }

        .report-fields select option {
        color: #000;
        }


        .generate-btn {
          align-self: flex-start;
          background: transparent;
          border: 1px solid currentColor;
          padding: 0.4rem 0.75rem;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
          font-size: 0.9rem;
        }

        .generate-btn:hover {
          opacity: 0.85;
        }
      `}</style>
    </div>
  );
}
