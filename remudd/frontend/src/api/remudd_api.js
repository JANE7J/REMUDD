import axios from 'axios';

// Set to your Flask backend port
const API_URL = 'http://127.0.0.1:5000';

export const analyzeManifest = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await axios.post(`${API_URL}/analyze`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const getHistory = async () => {
  const response = await axios.get(`${API_URL}/history`);
  return response.data;
};

export const compareManifests = async (fileBefore, fileAfter) => {
  const formData = new FormData();
  formData.append('file_before', fileBefore);
  formData.append('file_after', fileAfter);
  
  const response = await axios.post(`${API_URL}/compare`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const getDriftHistory = async () => {
  const response = await axios.get(`${API_URL}/drift/history`);
  return response.data;
};

export const analyzeCrossBrowser = async (chromeFile, firefoxFile, edgeFile) => {
  const formData = new FormData();
  if (chromeFile) formData.append('chrome_file', chromeFile);
  if (firefoxFile) formData.append('firefox_file', firefoxFile);
  if (edgeFile) formData.append('edge_file', edgeFile);
  
  const response = await axios.post(`${API_URL}/cross-browser`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};
