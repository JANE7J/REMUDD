import React, { useEffect, useState } from 'react';
import { Clock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { getHistory } from '../api/remudd_api';

const HistoryPanel = ({ refreshTrigger, onSelectRecord }) => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await getHistory();
        setHistory(data);
      } catch (err) {
        console.error("Error fetching history", err);
      }
    };
    fetchHistory();
  }, [refreshTrigger]);

  const getRiskIcon = (category) => {
    if (category === "Safe") return <ShieldCheck className="w-4 h-4 text-green-500" />;
    if (category === "Critical") return <ShieldAlert className="w-4 h-4 text-red-500" />;
    return <ShieldAlert className="w-4 h-4 text-orange-500" />;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full max-h-[calc(100vh-120px)] overflow-hidden flex flex-col">
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center shrink-0">
        <Clock className="w-5 h-5 text-gray-500 mr-2" />
        <h3 className="text-lg font-semibold text-gray-800">Scan History</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {history.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No extensions analyzed yet.</p>
        ) : (
          history.map((record) => (
            <div 
              key={record.id} 
              className="p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-semibold text-gray-700 truncate pr-2 max-w-[150px]" title={record.name}>
                  {record.name}
                </h4>
                <div className="flex items-center space-x-1 bg-white px-2 py-0.5 rounded shadow-sm border border-gray-100 shrink-0">
                  {getRiskIcon(record.category)}
                  <span className="text-xs font-bold text-gray-600">{record.score}</span>
                </div>
              </div>
              <p className="text-xs text-gray-400">
                {new Date(record.timestamp).toLocaleString(undefined, {
                  month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                })}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistoryPanel;
