import type { ReactNode } from "react";

interface DataTableProps {
  title: string;
  headers: string[];
  rows: ReactNode[][];
  actionLabel?: string;
}

export default function DataTable({ title, headers, rows, actionLabel = "View all" }: DataTableProps) {
  return <section className="data-card">
    <div className="table-title"><h2>{title}</h2><button>{actionLabel}</button></div>
    <div className="table-wrap"><table><thead><tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr></thead>
      <tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
    </table></div>
  </section>;
}
