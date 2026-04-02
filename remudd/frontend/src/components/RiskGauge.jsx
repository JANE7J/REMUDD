import React from 'react';

const RiskGauge = ({ score, category }) => {
  let color = "bg-green-500";
  let textColor = "text-green-600";
  let ringColor = "ring-green-100";
  if (category === "Moderate") {
    color = "bg-yellow-400";
    textColor = "text-yellow-600";
    ringColor = "ring-yellow-100";
  } else if (category === "High Risk") {
    color = "bg-orange-500";
    textColor = "text-orange-600";
    ringColor = "ring-orange-100";
  } else if (category === "Critical") {
    color = "bg-red-500";
    textColor = "text-red-600";
    ringColor = "ring-red-100";
  }

  const percent = Math.min(Math.max(score, 0), 100);

  return (
    <div className={`p-8 bg-white rounded-2xl shadow-sm border border-gray-100 ring-8 ${ringColor} w-full`}>
      <div className="text-center mb-6">
        <h3 className="text-gray-500 font-medium text-sm tracking-widest uppercase mb-1">Risk Score</h3>
        <p className={`text-6xl font-extrabold ${textColor}`}>{score}</p>
        <span className={`inline-block mt-3 px-4 py-1 rounded-full text-sm font-bold border ${textColor} border-current`}>
          {category}
        </span>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
        <div 
          className={`h-4 rounded-full transition-all duration-1000 ease-out ${color}`} 
          style={{ width: `${percent}%` }}
        ></div>
      </div>
      <div className="flex justify-between mt-2 text-xs text-gray-400 font-medium">
        <span>0 (Safe)</span>
        <span>100 (Critical)</span>
      </div>
    </div>
  );
};

export default RiskGauge;
