import React, { useEffect, useState } from 'react';
import { fetchHistory } from '../services/api';

const HistoryPage = ({ onViewDetails }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const data = await fetchHistory();
      setHistory(data);
    } catch (err) {
      console.error(err);
      setError('Unable to load history. Is the database connected?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleHistoryItemClick = (item) => {
    // Generate a clean api payload mockup to pass back to details page
    onViewDetails({
      API: item.apiName,
      Link: item.endpoint,
      Description: 'Loaded from history log. Open live sandbox to test endpoints.',
      Category: 'History Log',
      HTTPS: item.endpoint.startsWith('https'),
      Auth: 'Unknown'
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-805 px-6 py-12 animate-fadeIn">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900">Activity History</h2>
          <p className="text-xs text-slate-500 mt-1 font-semibold">Timeline tracker of recently tested and explored API endpoints</p>
        </div>

        {/* List render */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-16 bg-white border border-slate-200 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-white border border-slate-200 rounded-2xl max-w-md mx-auto p-6 space-y-3 shadow-sm">
            <p className="text-red-600 font-semibold text-sm">{error}</p>
            <button
              onClick={loadHistory}
              className="px-4 py-1.5 bg-blue-50 border border-blue-200 text-blue-600 text-xs font-bold rounded-lg hover:bg-blue-100 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-24 bg-white border border-dashed border-slate-300 rounded-2xl p-6 space-y-4 shadow-sm animate-fadeIn">
            <span className="text-4xl text-slate-300">🕒</span>
            <p className="text-slate-800 font-bold">No Activity Logged</p>
            <p className="text-xs text-slate-500 max-w-xs mx-auto font-medium">Open the Live Sandbox for any API to test requests, and logs will begin appearing here.</p>
          </div>
        ) : (
          <div className="relative border-l border-slate-300 ml-4 space-y-6">
            {history.map((item) => (
              <div key={item._id} className="relative pl-6 group">
                
                {/* Timeline node dot indicator */}
                <span className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-slate-300 group-hover:bg-blue-600 border border-slate-50 transition-colors" />

                <div 
                  onClick={() => handleHistoryItemClick(item)}
                  className="bg-white border border-slate-200 hover:border-slate-300/80 p-4 rounded-xl flex items-center justify-between cursor-pointer hover:bg-slate-50/50 transition-all duration-300 shadow-sm"
                >
                  <div className="space-y-1 pr-4 truncate">
                    <h4 className="text-sm font-bold text-slate-850 group-hover:text-blue-600 transition-colors">
                      {item.apiName}
                    </h4>
                    <span className="text-xs text-slate-400 font-mono block truncate max-w-lg font-medium">
                      {item.endpoint}
                    </span>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <span className="text-[10px] text-slate-500 font-bold block">
                      {new Date(item.lastViewedAt).toLocaleDateString()}
                    </span>
                    <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">
                      {new Date(item.lastViewedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default HistoryPage;
