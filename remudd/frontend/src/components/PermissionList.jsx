import React from 'react';
import { AlertTriangle, Info, CheckCircle } from 'lucide-react';

const PermissionList = ({ permissions, explanations }) => {
  if (!permissions || permissions.length === 0) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-sm border border-green-100 h-full">
        <div className="flex items-center space-x-3 text-green-600 mb-2">
          <CheckCircle className="w-5 h-5" />
          <h3 className="text-lg font-semibold">No risky permissions found</h3>
        </div>
        <p className="text-gray-500">This extension does not request any dangerous access.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full max-h-[500px]">
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 shrink-0">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center">
          <AlertTriangle className="w-5 h-5 text-orange-500 mr-2" />
          Flagged Permissions ({permissions.length})
        </h3>
      </div>
      <div className="divide-y divide-gray-100 overflow-y-auto flex-1 p-0">
        {permissions.map((perm, idx) => (
          <div key={idx} className="p-6 hover:bg-gray-50 transition-colors">
            <div className="flex items-start">
              <div className="mt-1 mr-4 shrink-0">
                <Info className="w-5 h-5 text-blue-400" />
              </div>
              <div className="overflow-hidden">
                <span className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-sm font-mono rounded mb-2 break-all">
                  {perm}
                </span>
                <p className="text-gray-700 leading-relaxed text-sm">
                  {explanations[perm] || "This permission grants access to browser capabilities."}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PermissionList;
