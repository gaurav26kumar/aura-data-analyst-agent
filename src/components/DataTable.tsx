import { useMemo, useState } from "react";
import { WorkspaceIcon } from "./WorkspaceIcon";
import type { ParsedCsv, ColumnType } from "../lib/csv";

interface DataTableProps {
  data: ParsedCsv;
  onReset: () => void;
  previewRowCount?: number;
  expanded?: boolean;
  resetDisabled?: boolean;
}

const TYPE_BADGE_STYLES: Record<ColumnType, string> = {
  number: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  string: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",
  boolean: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
  date: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  empty: "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-300",
};

export function DataTable({ data, onReset, previewRowCount = 50, expanded = false, resetDisabled = false }: DataTableProps) {
  const [query, setQuery] = useState("");
  const [missing, setMissing] = useState(false);
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState<{name: string; ascending: boolean} | null>(null);
  const records = useMemo(() => {
    const term = query.trim().toLowerCase();
    const indices = data.rows.map((_, index) => index).filter(index => {
      const row = data.rows[index];
      if (missing && !data.columns.some(col => !row[col.name]?.trim())) return false;
      return !term || data.columns.some(col => row[col.name]?.toLowerCase().includes(term));
    });
    if (sort) {
      const numeric = data.columns.find(col => col.name === sort.name)?.type === "number";
      const collator = new Intl.Collator("en", {numeric:true});
      indices.sort((a,b) => {
        const left = data.rows[a][sort.name] ?? "";
        const right = data.rows[b][sort.name] ?? "";
        if (!left.trim() || !right.trim()) return Number(!left.trim()) - Number(!right.trim());
        const order = numeric && Number.isFinite(Number(left)) && Number.isFinite(Number(right))
          ? Number(left) - Number(right) : collator.compare(left, right);
        return sort.ascending ? order : -order;
      });
    }
    return indices;
  }, [data, query, missing, sort]);
  const start = page * previewRowCount;
  const previewRows = records.slice(start, start + previewRowCount);

  return (
    <div className="dataset-preview w-full min-w-0">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div>
          <h2 className="font-semibold text-[var(--color-text)] break-all">{data.fileName}</h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            {data.totalRows.toLocaleString("en-US")} rows · {data.columns.length} columns
          </p>
        </div>
        <button
          onClick={onReset}
          disabled={resetDisabled}
          className="analysis-action disabled:opacity-50"
        >
          <WorkspaceIcon name="file" width={15} height={15}/> Replace dataset
        </button>
      </div>

      <div className="explore-controls">
        <input type="search" placeholder="Search all records" aria-label="Search all records" value={query}
          onChange={event => {setQuery(event.target.value); setPage(0);}}/>
        <label><input type="checkbox" checked={missing} onChange={event => {setMissing(event.target.checked); setPage(0);}}/> Missing values only</label>
        <span role="status">{records.length.toLocaleString()} {records.length === 1 ? "match" : "matches"}</span>
        {(query || missing || sort) && <button className="workspace-small-button" onClick={() => {
          setQuery(""); setMissing(false); setSort(null); setPage(0);
        }}>Reset view</button>}
      </div>
      {data.warnings.length > 0 && (
        <div className="mb-4 rounded-2xl bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
          {data.warnings.map((w, i) => (
            <p key={i}>{w}</p>
          ))}
        </div>
      )}

      <div className={expanded ? "result-table-scroll dataset-scroll max-h-[55dvh]" : "result-table-scroll dataset-scroll max-h-[140px] lg:max-h-[260px]"} tabIndex={0} role="region" aria-label="Dataset preview">
        <table className="result-grid">
          <thead className="bg-[var(--color-surface-muted)] sticky top-0 z-10">
            <tr>
              <th scope="col" className="result-row-index">#</th>
              {data.columns.map((col) => (
                <th key={col.name} aria-sort={sort?.name === col.name ? (sort.ascending ? "ascending" : "descending") : "none"} className="px-3 py-2 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <button onClick={() => {
                      setSort({name:col.name, ascending:sort?.name !== col.name || !sort.ascending});
                      setPage(0);
                    }}>{col.name} {sort?.name === col.name ? (sort.ascending ? "↑" : "↓") : "↕"}</button>
                    <span
                      className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full ${TYPE_BADGE_STYLES[col.type]}`}
                    >
                      {col.type}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {!records.length && <tr><td colSpan={data.columns.length + 1} className="p-4">No matching rows. Try a different search or reset the view.</td></tr>}
            {previewRows.map((rowIndex) => (
              <tr
                key={rowIndex}
                className="border-t border-[var(--color-border)] odd:bg-[var(--color-surface)] even:bg-[var(--color-surface-muted)]/40"
              >
                <td className="result-row-index">{rowIndex + 1}</td>
                {data.columns.map((col) => (
                  <td key={col.name} className="px-3 py-2 whitespace-nowrap text-[var(--color-text)]">
                    {data.rows[rowIndex][col.name]?.trim() ? data.rows[rowIndex][col.name] : (
                      <span className="text-[var(--color-text-muted)] italic">—</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="explore-controls">
        <button className="workspace-small-button" disabled={!page} onClick={() => setPage(page-1)}>Previous</button>
        <span>{records.length ? start+1 : 0}–{start+previewRows.length} of {records.length.toLocaleString()}</span>
        <button className="workspace-small-button" disabled={start+previewRows.length >= records.length} onClick={() => setPage(page+1)}>Next</button>
      </div>
    </div>
  );
}
