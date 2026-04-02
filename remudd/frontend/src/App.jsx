import React, { useState } from 'react';
import { Shield, FileSearch, ArrowLeftRight, Globe } from 'lucide-react';
import FileUpload from './components/FileUpload';
import RiskGauge from './components/RiskGauge';
import PermissionList from './components/PermissionList';
import HistoryPanel from './components/HistoryPanel';
import DriftComparison from './components/DriftComparison';
import DriftReport from './components/DriftReport';
import DriftTimeline from './components/DriftTimeline';
import CrossBrowserUpload from './components/CrossBrowserUpload';
import CrossBrowserReport from './components/CrossBrowserReport';

function App() {
  const [activeTab, setActiveTab] = useState('risk'); 
  
  // Phase 1 State
  const [riskReport, setRiskReport] = useState(null);
  const [riskError, setRiskError] = useState('');
  const [riskTrigger, setRiskTrigger] = useState(0);

  // Phase 2 State
  const [driftReport, setDriftReport] = useState(null);
  const [driftError, setDriftError] = useState('');
  const [driftTrigger, setDriftTrigger] = useState(0);

  // Phase 3 State
  const [crossReport, setCrossReport] = useState(null);
  const [crossError, setCrossError] = useState('');

  return (
    <div className="min-h-screen font-sans bg-gray-50 flex flex-col">
      <header className="bg-white shadow-sm border-b border-gray-200 py-3 px-8 flex flex-col md:flex-row items-center justify-between shrink-0 w-full z-10">
        <div className="flex items-center mb-4 md:mb-0">
          <Shield className="w-8 h-8 text-blue-600 mr-3" />
          <div className="mr-8">
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight leading-none">REMUDD</h1>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-0.5">Runtime Security</p>
          </div>
        </div>
        
        <div className="flex space-x-2 bg-gray-100 p-1 rounded-xl overflow-x-auto">
          <button onClick={() => setActiveTab('risk')} className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${activeTab === 'risk' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
            <FileSearch className="w-4 h-4" /><span>Risk Scorer</span>
          </button>
          <button onClick={() => setActiveTab('drift')} className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${activeTab === 'drift' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
            <ArrowLeftRight className="w-4 h-4" /><span>Drift Detector</span>
          </button>
          <button onClick={() => setActiveTab('cross')} className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${activeTab === 'cross' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
            <Globe className="w-4 h-4" /><span>Cross Browser</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto p-6 md:p-8">
        
        {activeTab === 'risk' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 animate-in fade-in duration-300">
            <div className="lg:col-span-1 h-[calc(100vh-140px)] sticky top-24">
              <HistoryPanel refreshTrigger={riskTrigger} />
            </div>
            <div className="lg:col-span-3 space-y-8 pb-10">
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                <div className="max-w-xl mx-auto">
                  <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Analyze an Extension</h2>
                  <FileUpload onUploadSuccess={(data) => {setRiskReport(data); setRiskError(''); setRiskTrigger(p=>p+1);}} onError={(e) => {setRiskError(e); setRiskReport(null);}} />
                  {riskError && <div className="mt-4 p-4 text-red-700 bg-red-50 rounded-lg">{riskError}</div>}
                </div>
              </div>
              {riskReport && (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                  <div className="flex flex-col justify-center"><RiskGauge score={riskReport.score} category={riskReport.category} /></div>
                  <div className="flex flex-col"><PermissionList permissions={riskReport.flagged_permissions} explanations={riskReport.explanations} /></div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'drift' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 animate-in fade-in duration-300">
            <div className="lg:col-span-1 h-[calc(100vh-140px)] sticky top-24">
              <DriftTimeline refreshTrigger={driftTrigger} />
            </div>
            <div className="lg:col-span-3 space-y-8 pb-10">
              <DriftComparison onCompareSuccess={(data) => {setDriftReport(data); setDriftError(''); setDriftTrigger(p=>p+1);}} onError={(e) => {setDriftError(e); setDriftReport(null);}} />
              {driftError && <div className="p-4 text-red-700 bg-red-50 rounded-lg max-w-3xl mx-auto">{driftError}</div>}
              {driftReport && <div className="animate-in fade-in slide-in-from-bottom-4 duration-500"><DriftReport report={driftReport} /></div>}
            </div>
          </div>
        )}

        {activeTab === 'cross' && (
          <div className="space-y-8 pb-10 animate-in fade-in duration-300">
            <CrossBrowserUpload onAnalyzeSuccess={(data) => {setCrossReport(data); setCrossError('');}} onError={(e) => {setCrossError(e); setCrossReport(null);}} />
            {crossError && <div className="p-4 text-red-700 bg-red-50 rounded-lg max-w-3xl mx-auto text-center">{crossError}</div>}
            {crossReport && <div className="animate-in fade-in slide-in-from-bottom-4 duration-500"><CrossBrowserReport report={crossReport} /></div>}
          </div>
        )}

      </main>
    </div>
  );
}

export default App;
