import React, { useEffect, useState } from 'react';
import { GitCommit, Activity } from 'lucide-react';
import { getDriftHistory } from '../api/remudd_api';

const DriftTimeline = ({ refreshTrigger }) => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await getDriftHistory();
        setHistory(data);
      } catch (err) {
        console.error("Error fetching drift history", err);
      }
    };
    fetchHistory();
  }, [refreshTrigger]);

  const getStyle = (severity) => {
    switch (severity) {
      case 'Safe':
      case 'Low': return "border-green-400 bg-green-50 text-green-700";
      case 'Medium': return "border-yellow-400 bg-yellow-50 text-yellow-700";
      case 'High Risk':
      case 'High': return "border-orange-400 bg-orange-50 text-orange-700";
      case 'Critical': return "border-red-400 bg-red-50 text-red-700";
      default: return "border-gray-400 bg-gray-50 text-gray-700";
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full max-h-[calc(100vh-120px)] overflow-hidden flex flex-col">
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center shrink-0">
        <Activity className="w-5 h-5 text-gray-500 mr-2" />
        <h3 className="text-lg font-semibold text-gray-800">Drift Tracking</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto px-6 py-6 border-l border-gray-200 ml-6 relative">
        {history.length === 0 ? (
          <p className="text-gray-400 text-center py-8 -ml-6">No drift analyses yet.</p>
        ) : (
          history.map((record) => (
            <div key={record.id} className="mb-6 relative">
              <span className="absolute -left-[35px] top-1 bg-white border-2 border-gray-300 rounded-full w-5 h-5 flex items-center justify-center">
                <GitCommit className="w-3 h-3 text-gray-400" />
              </span>
              <div className={`p-4 rounded-lg border-l-4 ${getStyle(record.severity)}`}>
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-bold text-sm truncate max-w-[120px]" title={record.ext_name}>
                    {record.ext_name}
                  </h4>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white bg-opacity-50">
                    +{record.drift_score} pts
                  </span>
                </div>
                <p className="text-xs opacity-80 font-medium">
                  {new Date(record.timestamp).toLocaleString(undefined, {
                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                  })}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DriftTimeline;
