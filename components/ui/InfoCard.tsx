import React from "react";

/**
 * Simple InfoCard component displaying a title and a list of string items.
 * Props:
 *  - title: Card title.
 *  - items: Array of strings to display as a list.
 */
export default function InfoCard({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm">
      <h2 className="mb-2 text-lg font-semibold text-gray-900">{title}</h2>
      <ul className="list-disc space-y-1 pl-5 text-gray-800">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
