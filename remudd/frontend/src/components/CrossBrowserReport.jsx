import React from 'react';
import { AlertCircle, ShieldAlert, CheckCircle } from 'lucide-react';

const BrowserColumn = ({ name, data, exclusives }) => {
  if (!data) return (
    <div className="flex-1 bg-gray-50 rounded-xl p-6 border border-gray-100 flex items-center justify-center text-gray-400">
      <p>No {name} manifest provided</p>
    </div>
  );

  return (
    <div className="flex-1 bg-white rounded-xl p-6 border border-gray-200 shadow-sm flex flex-col">
      <div className="text-center pb-4 border-b border-gray-100 mb-4">
        <h3 className="font-bold text-lg text-gray-800">{name}</h3>
        <p className="text-3xl font-extrabold text-gray-700 mt-2">{data.score}</p>
        <p className="text-xs uppercase font-semibold text-gray-400 mt-1">Risk Score ({data.category})</p>
      </div>
      
      <div className="flex-1">
        <h4 className="text-sm font-bold text-gray-500 mb-3 uppercase tracking-wider">Exclusive Permissions</h4>
        {exclusives && exclusives.length > 0 ? (
          <ul className="space-y-2">
            {exclusives.map((p, i) => (
              <li key={i} className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg font-mono flex items-start">
                <AlertCircle className="w-4 h-4 mr-2 mt-0.5 shrink-0" /> {p}
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex items-center text-green-600 text-sm">
            <CheckCircle className="w-4 h-4 mr-1" /> None
          </div>
        )}
      </div>
    </div>
  );
};

const CrossBrowserReport = ({ report }) => {
  const { browser_reports, exclusive_permissions, riskiest_browser, summary } = report;

  return (
    <div className="space-y-6">
      {/* Alert Banner */}
      <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-r-xl flex items-start shadow-sm mix-blend-multiply">
        <ShieldAlert className="w-6 h-6 text-red-600 mr-4 shrink-0" />
        <div>
          <h3 className="text-red-800 font-bold text-lg">Riskiest Profile: {riskiest_browser}</h3>
          <p className="text-red-700 mt-1 font-medium">{summary}</p>
        </div>
      </div>

      {/* 3 Columns */}
      <div className="flex flex-col md:flex-row gap-6">
        <BrowserColumn name="Google Chrome" data={browser_reports.chrome} exclusives={exclusive_permissions.chrome} />
        <BrowserColumn name="Mozilla Firefox" data={browser_reports.firefox} exclusives={exclusive_permissions.firefox} />
        <BrowserColumn name="Microsoft Edge" data={browser_reports.edge} exclusives={exclusive_permissions.edge} />
      </div>
    </div>
  );
};

export default CrossBrowserReport;
