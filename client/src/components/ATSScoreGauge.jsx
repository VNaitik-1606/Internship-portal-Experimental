import React from 'react';

const getColor = (score) => {
  if (score >= 75) return '#057642';
  if (score >= 50) return '#b06a00';
  return '#c0392b';
};

const ATSScoreGauge = ({ score = 0, size = 96 }) => {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;
  const color = getColor(score);

  return (
    <div className="ats-gauge" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="#e0e0e0" strokeWidth="8" fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth="8"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ats-gauge-label" style={{ color }}>
        {score}
        <span>%</span>
      </div>
    </div>
  );
};

export default ATSScoreGauge;
