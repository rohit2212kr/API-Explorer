import React, { useState } from 'react';
import api from '../services/api';

const Home = () => {
  const [healthStatus, setHealthStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const checkBackendHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/health');
      setHealthStatus(response.data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to connect to backend');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center px-6 py-12">
      <div className="max-w-4xl w-full space-y-12">
        {/* Hero Section */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-slate-800 bg-slate-900 text-xs text-indigo-400 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Live API Live-Fetching Active</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-200 to-cyan-300 bg-clip-text text-transparent">
            Public API Explorer
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto text-base">
            Explore, inspect, and test hundreds of public REST APIs. Built on the MERN stack with live-fetched metadata for optimal efficiency and speed.
          </p>
        </div>

        {/* Integration Check Section */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
            <div>
              <h3 className="font-semibold text-lg text-white">System Integration Status</h3>
              <p className="text-xs text-slate-400">Verify connection between React frontend and Node Express backend</p>
            </div>
            <button
              onClick={checkBackendHealth}
              disabled={loading}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 shadow-md ${
                loading
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white hover:shadow-indigo-500/10'
              }`}
            >
              {loading ? 'Checking...' : 'Check Backend Health'}
            </button>
          </div>

          {/* Health Check Results */}
          {healthStatus && (
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 animate-fadeIn">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="text-sm font-semibold text-emerald-400">Connection Successful</span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-xs pt-2">
                <div>
                  <span className="text-slate-500 block">Status Message:</span>
                  <span className="text-slate-300 font-medium">{healthStatus.message}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Server Time:</span>
                  <span className="text-slate-300 font-medium">
                    {new Date(healthStatus.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-red-950/20 border border-red-900/50 space-y-1 animate-fadeIn">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                <span className="text-sm font-semibold text-red-400">Connection Failed</span>
              </div>
              <p className="text-xs text-red-300 font-mono">{error}</p>
              <p className="text-[11px] text-slate-400 mt-2">
                Make sure your backend server is running on <code className="bg-slate-950 px-1 py-0.5 rounded text-indigo-400 font-mono">http://localhost:5000</code> and CORS is working.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
