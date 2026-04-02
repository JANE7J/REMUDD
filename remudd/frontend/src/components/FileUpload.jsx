import React, { useState } from 'react';
import { Upload } from 'lucide-react';

const FileUpload = ({ onUploadSuccess, onError }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragging(true);
    } else if (e.type === "dragleave") {
      setIsDragging(false);
    }
  };

  const processFile = async (file) => {
    if (!file || !file.name.endsWith('.json')) {
      onError("Please upload a valid .json file.");
      return;
    }
    setLoading(true);
    try {
      const api = await import('../api/remudd_api');
      const result = await api.analyzeManifest(file);
      onUploadSuccess(result);
    } catch (error) {
      console.error(error);
      onError(error.response?.data?.error || "Failed to analyze manifest.");
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div 
      className={`p-10 border-2 border-dashed rounded-xl text-center bg-white shadow-sm transition-all duration-300
        ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400'} 
        ${loading ? 'opacity-50 pointer-events-none' : ''}`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <input type="file" accept=".json" id="file-upload" className="hidden" onChange={handleChange} />
      <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center justify-center space-y-4">
        <Upload className={`w-12 h-12 ${isDragging ? 'text-blue-500' : 'text-gray-400'}`} />
        <div>
          <p className="text-xl font-semibold text-gray-700">
            {loading ? 'Analyzing...' : 'Upload manifest.json'}
          </p>
          <p className="text-sm text-gray-500 mt-2">Drag and drop or click to browse</p>
        </div>
      </label>
    </div>
  );
};

export default FileUpload;
