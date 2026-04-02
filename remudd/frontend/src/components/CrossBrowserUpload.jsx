import React, { useState } from 'react';
import { Upload, Globe } from 'lucide-react';

const Box = ({ label, file, setFile, colorClass }) => {
  const [isDragging, setIsDragging] = useState(false);
  const handleDrag = (e) => { e.preventDefault(); if(e.type==="dragenter"||e.type==="dragover") setIsDragging(true); else setIsDragging(false); };
  const handleDrop = (e) => { e.preventDefault(); setIsDragging(false); if(e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]); };
  
  return (
    <div 
      className={`flex-1 p-6 border-2 border-dashed rounded-xl text-center shadow-sm relative transition-all ${isDragging ? colorClass : 'border-gray-300 bg-white hover:border-gray-400'}`}
      onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
    >
      <input type="file" accept=".json" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={(e) => setFile(e.target.files[0])} />
      <Upload className={`w-8 h-8 mx-auto mb-2 ${file ? 'text-green-500' : 'text-gray-400'}`} />
      <p className="font-bold text-gray-700">{label}</p>
      <p className="text-xs text-gray-500 mt-1 truncate">{file ? file.name : 'Upload manifest.json'}</p>
    </div>
  );
};

const CrossBrowserUpload = ({ onAnalyzeSuccess, onError }) => {
  const [chromeFile, setChromeFile] = useState(null);
  const [firefoxFile, setFirefoxFile] = useState(null);
  const [edgeFile, setEdgeFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!chromeFile && !firefoxFile && !edgeFile) {
      onError("Upload at least one browser manifest to analyze."); return;
    }
    setLoading(true);
    try {
      const api = await import('../api/remudd_api');
      const result = await api.analyzeCrossBrowser(chromeFile, firefoxFile, edgeFile);
      onAnalyzeSuccess(result);
    } catch (err) {
      onError(err.response?.data?.error || "Analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <Globe className="w-8 h-8 text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Cross-Browser Analysis</h2>
        <p className="text-gray-500 mt-2">Upload multiple manifests side-by-side to expose platform-specific vulnerability gaps.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <Box label="Chrome (MV3)" file={chromeFile} setFile={setChromeFile} colorClass="border-blue-500 bg-blue-50" />
        <Box label="Firefox (MV2)" file={firefoxFile} setFile={setFirefoxFile} colorClass="border-orange-500 bg-orange-50" />
        <Box label="Edge (MV3)" file={edgeFile} setFile={setEdgeFile} colorClass="border-cyan-500 bg-cyan-50" />
      </div>

      <div className="text-center">
        <button 
          onClick={handleAnalyze} disabled={loading || (!chromeFile && !firefoxFile && !edgeFile)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl disabled:opacity-50 shadow-md transition-all"
        >
          {loading ? 'Analyzing Footprints...' : 'Run Cross-Browser Scan'}
        </button>
      </div>
    </div>
  );
};

export default CrossBrowserUpload;
