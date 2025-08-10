import React from 'react';
import './SummaryCard.css';

const SummaryCard = ({ title, value, color = '#2563eb' }) => {
  return (
    <div className="summary-card" style={{ borderColor: color }}>
      <h4>{title}</h4>
      <p>{value}</p>
    </div>
  );
};

export default SummaryCard;
