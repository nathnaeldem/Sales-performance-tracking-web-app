import React from 'react';
import './DetailSection.css';

const DetailSection = ({ title, columns, rows, renderRow }) => {
  if (!rows || rows.length === 0) return null;
  return (
    <div className="detail-section">
      <h4>{title}</h4>
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>{rows.map((r, idx) => renderRow(r, idx))}</tbody>
      </table>
    </div>
  );
};

export default DetailSection;
