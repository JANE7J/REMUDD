import React from 'react';
import { ShieldAlert, Info, AlertTriangle, ShieldCheck } from 'lucide-react';

const DriftReport = ({ report }) => {
  const { drift_score, drift_severity, flags, summary, recommendation } = report;

  let color = "bg-green-500";
  let textColor = "text-green-600";
  let badgeColor = "bg-green-100 text-green-800 border-green-200";
  let Icon = ShieldCheck;
  
  if (drift_severity === "Medium") {
    color = "bg-yellow-400";
    textColor = "text-yellow-600";
    badgeColor = "bg-yellow-100 text-yellow-800 border-yellow-200";
    Icon = AlertTriangle;
  } else if (drift_severity === "High") {
    color = "bg-orange-500";
    textColor = "text-orange-600";
    badgeColor = "bg-orange-100 text-orange-800 border-orange-200";
    Icon = ShieldAlert;
  } else if (drift_severity === "Critical") {
    color = "bg-red-500";
    textColor = "text-red-600";
    badgeColor = "bg-red-100 text-red-800 border-red-200";
    Icon = ShieldAlert;
  }

  const getFlagStyle = (type) => {
    switch (type) {
      case 'critical': return 'bg-red-50 text-red-700 border-red-100';
      case 'high': return 'bg-orange-50 text-orange-700 border-orange-100';
      case 'medium': return 'bg-yellow-50 text-yellow-700 border-yellow-100';
      case 'low': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'safe': return 'bg-green-50 text-green-700 border-green-100 line-through opacity-70';
      default: return 'bg-gray-50 text-gray-700 border-gray-100';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col md:flex-row h-full">
      <div className="md:w-1/3 bg-gray-50 border-r border-gray-200 p-8 flex flex-col items-center justify-center text-center shrink-0">
        <Icon className={`w-16 h-16 ${textColor} mb-4`} />
        <h3 className="text-gray-500 font-medium text-sm tracking-widest uppercase mb-1">Drift Score</h3>
        <p className={`text-6xl font-extrabold ${textColor} mb-3`}>{drift_score}</p>
        <span className={`inline-block px-4 py-1 rounded-full text-sm font-bold border ${badgeColor} mb-6`}>
          {drift_severity} Update
        </span>
        <div className="text-left w-full space-y-4">
          <div>
            <h4 className="text-xs font-bold text-gray-500 uppercase">Assessment</h4>
            <p className="text-gray-800 font-medium mt-1">{summary}</p>
          </div>
          <div>
            <h4 className="text-xs font-bold text-gray-500 uppercase">Recommendation</h4>
            <p className="text-gray-700 mt-1">{recommendation}</p>
          </div>
        </div>
      </div>

      <div className="md:w-2/3 flex flex-col max-h-[500px]">
        <div className="px-6 py-4 border-b border-gray-100 shrink-0">
          <h3 className="text-lg font-bold text-gray-800">Detected Changes ({flags.length})</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {flags.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <ShieldCheck className="w-10 h-10 text-green-400 mx-auto mb-3" />
              <p>No functional drift detected between versions.</p>
            </div>
          ) : (
            flags.map((flag, idx) => (
              <div key={idx} className={`p-4 rounded-xl border flex items-start ${getFlagStyle(flag.type)}`}>
                <Info className="w-5 h-5 mr-3 shrink-0 mt-0.5 opacity-70" />
                <p className="font-medium text-sm leading-relaxed">{flag.description}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default DriftReport;
