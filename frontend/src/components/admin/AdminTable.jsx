import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function AdminTable({
  columns,
  data,
  getRowKey = (row, index) => row.id ?? index,
  emptyMessage = "No data available",
  pageSize = 10,
}) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(data.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const startIndex = (currentPage - 1) * pageSize;
  const visibleRows = data.slice(startIndex, startIndex + pageSize);

  useEffect(() => {
    setPage(1);
  }, [data, pageSize]);

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-max text-left">
          <thead className="bg-sage">
            <tr className="text-[11px] font-medium text-muted">
              {columns.map((column) => {
                const isActionColumn = column.key === "actions";
                return (
                  <th
                    key={column.key}
                    scope="col"
                    style={{ width: column.width, minWidth: column.minWidth }}
                    className={`whitespace-nowrap px-3 py-2.5 ${isActionColumn ? "sticky right-0 z-20 bg-sage shadow-[-8px_0_12px_-10px_rgba(31,35,40,0.25)]" : ""} ${column.headerClassName ?? ""}`}
                  >
                    {column.header}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-3 py-8 text-center text-[12px] text-muted"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              visibleRows.map((row, rowIndex) => (
                <tr
                  key={getRowKey(row, startIndex + rowIndex)}
                  className="border-t border-line text-[11px] text-ink"
                >
                  {columns.map((column) => {
                    const isActionColumn = column.key === "actions";
                    return (
                      <td
                        key={column.key}
                        className={`whitespace-nowrap px-3 py-2.5 ${isActionColumn ? "sticky right-0 z-10 bg-white shadow-[-8px_0_12px_-10px_rgba(31,35,40,0.25)]" : ""} ${column.cellClassName ?? ""}`}
                      >
                        {column.render ? column.render(row) : row[column.key]}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data.length > pageSize && (
        <div className="flex items-center justify-between gap-4 border-t border-line px-3 py-2.5 text-[11px] text-muted">
          <span>
            Showing {startIndex + 1}–{Math.min(startIndex + pageSize, data.length)} of {data.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous page"
              className="rounded-md border border-line p-1 hover:bg-sage disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>
            <span>
              Page {currentPage} of {pageCount}
            </span>
            <button
              type="button"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage === pageCount}
              aria-label="Next page"
              className="rounded-md border border-line p-1 hover:bg-sage disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
