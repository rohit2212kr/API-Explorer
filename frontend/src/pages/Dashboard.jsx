import React, { useEffect, useState } from 'react';
import { fetchDirectory } from '../services/api';

const Dashboard = ({ onNavigateToExplorer }) => {
  const [stats, setStats] = useState({
    totalApis: 0,
    totalCategories: 0,
    secureApis: 0,
    topCategories: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        const data = await fetchDirectory();
        const entries = data.entries || [];

        // Calculate statistics
        const categories = new Set();
        let secureCount = 0;
        const categoryCounts = {};

        entries.forEach((api) => {
          if (api.Category) {
            categories.add(api.Category);
            categoryCounts[api.Category] = (categoryCounts[api.Category] || 0) + 1;
          }
          if (api.HTTPS) {
            secureCount++;
          }
        });

        // Get top 6 categories sorted by count
        const sortedCategories = Object.entries(categoryCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([name, count]) => ({ name, count }));

        setStats({
          totalApis: entries.length,
          totalCategories: categories.size,
          secureApis: secureCount,
          topCategories: sortedCategories,
        });
      } catch (err) {
        console.error(err);
        setError('Unable to load directory statistics. Is the backend server running?');
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 px-6 py-12 md:py-16 animate-fadeIn">
      <div className="max-w-7xl mx-auto space-y-16">
        
        {/* Hero Section */}
        <div className="text-center space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-blue-100 bg-blue-50/80 text-xs text-blue-700 font-bold uppercase tracking-wider">
            <span>🚀 Live Directory Active</span>
          </div>
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Discover & Test Public APIs
          </h2>
          <p className="text-slate-600 text-lg md:text-xl font-normal leading-relaxed">
            A clean developer workspace to search, filter, and safely proxy requests to hundreds of public REST APIs in real-time.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <button
              onClick={() => onNavigateToExplorer()}
              className="px-6 py-3 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300"
            >
              Explore API Workspace
            </button>
            <a
              href="https://github.com/public-api-lists/public-api-lists"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-xl font-bold bg-white border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-900 transition-all duration-300 shadow-sm"
            >
              GitHub Source
            </a>
          </div>
        </div>

        {/* Stats Section */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-32 bg-white border border-slate-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center max-w-md mx-auto space-y-3 shadow-sm">
            <p className="text-red-600 font-semibold text-sm">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-bold rounded-lg border border-blue-200 transition-colors"
            >
              Retry Connection
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Total APIs */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group hover:border-blue-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/5 rounded-full blur-xl pointer-events-none group-hover:bg-blue-600/10 transition-colors" />
              <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Available APIs</span>
              <p className="text-4xl md:text-5xl font-black text-blue-600 mt-2">{stats.totalApis}</p>
              <p className="text-xs text-slate-500 mt-3">Live entries parsed dynamically from community datasets</p>
            </div>

            {/* Total Categories */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group hover:border-blue-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/5 rounded-full blur-xl pointer-events-none group-hover:bg-blue-600/10 transition-colors" />
              <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Unique Categories</span>
              <p className="text-4xl md:text-5xl font-black text-blue-600 mt-2">{stats.totalCategories}</p>
              <p className="text-xs text-slate-500 mt-3">Spanning everything from Animals and Cryptocurrencies to Weather</p>
            </div>

            {/* Secure HTTPS */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group hover:border-blue-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/5 rounded-full blur-xl pointer-events-none group-hover:bg-blue-600/10 transition-colors" />
              <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Secure Protocols</span>
              <p className="text-4xl md:text-5xl font-black text-blue-600 mt-2">
                {stats.totalApis ? Math.round((stats.secureApis / stats.totalApis) * 100) : 0}%
              </p>
              <p className="text-xs text-slate-500 mt-3">
                {stats.secureApis} of {stats.totalApis} endpoints implement strict SSL encryption
              </p>
            </div>
          </div>
        )}

        {/* Categories Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-slate-900">Popular API Categories</h3>
              <p className="text-xs text-slate-500">Quick link entry points to popular explore workspace sections</p>
            </div>
            <button
              onClick={() => onNavigateToExplorer()}
              className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1"
            >
              <span>View All</span>
              <span>→</span>
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-20 bg-white border border-slate-200 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              {stats.topCategories.map((cat) => (
                <button
                  key={cat.name}
                  onClick={() => onNavigateToExplorer(cat.name)}
                  className="bg-white border border-slate-200 rounded-xl p-4 text-left hover:border-blue-500/30 hover:bg-blue-50/20 transition-all duration-300 group shadow-sm"
                >
                  <span className="text-xs text-slate-500 group-hover:text-blue-600 font-bold block truncate">
                    {cat.name}
                  </span>
                  <span className="text-lg font-black text-slate-800 block mt-1">{cat.count} APIs</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
