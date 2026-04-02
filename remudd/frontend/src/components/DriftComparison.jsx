import React, { useState } from 'react';
import { Upload, ArrowRight } from 'lucide-react';

const FileDropZone = ({ label, file, setFile }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setIsDragging(true);
    else if (e.type === "dragleave") setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  return (
    <div 
      className={`p-6 border-2 border-dashed rounded-xl text-center shadow-sm transition-all duration-300 relative
        ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white hover:border-blue-400'}`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <input type="file" accept=".json" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleChange} />
      <div className="flex flex-col items-center justify-center space-y-2 pointer-events-none">
        <Upload className={`w-8 h-8 ${file ? 'text-green-500' : (isDragging ? 'text-blue-500' : 'text-gray-400')}`} />
        <p className="font-semibold text-gray-700">
          {file ? file.name : label}
        </p>
        <p className="text-xs text-gray-400">{file ? 'Ready' : 'Drop manifest.json here'}</p>
      </div>
    </div>
  );
};

const DriftComparison = ({ onCompareSuccess, onError }) => {
  const [fileBefore, setFileBefore] = useState(null);
  const [fileAfter, setFileAfter] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCompare = async () => {
    if (!fileBefore || !fileAfter) {
      onError("Please upload both the older and newer versions of the manifest.");
      return;
    }
    setLoading(true);
    try {
      const api = await import('../api/remudd_api');
      const result = await api.compareManifests(fileBefore, fileAfter);
      onCompareSuccess(result);
    } catch (err) {
      console.error(err);
      onError(err.response?.data?.error || "Failed to compare manifests.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Compare Extension Updates</h2>
      <p className="text-center text-gray-500 mb-8 max-w-lg mx-auto">Upload an older manifest and a newer manifest to immediately detect hidden behavioral changes and permission drift.</p>
      
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
        <div className="flex-1 w-full">
          <FileDropZone label="Older Version (Before)" file={fileBefore} setFile={setFileBefore} />
        </div>
        <div className="shrink-0 text-gray-300 rotate-90 md:rotate-0">
          <ArrowRight className="w-8 h-8" />
        </div>
        <div className="flex-1 w-full">
          <FileDropZone label="Newer Version (After)" file={fileAfter} setFile={setFileAfter} />
        </div>
      </div>
      
      <div className="text-center">
        <button 
          onClick={handleCompare}
          disabled={!fileBefore || !fileAfter || loading}
          className={`px-8 py-3 rounded-xl font-bold text-white transition-all shadow-md
            ${(!fileBefore || !fileAfter || loading) ? 'bg-blue-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg'}`}
        >
          {loading ? 'Analyzing Drift...' : 'Detect Update Drift'}
        </button>
      </div>
    </div>
  );
};

export default DriftComparison;
