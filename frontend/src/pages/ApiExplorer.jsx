import React, { useEffect, useState, useRef, useMemo } from 'react';
import { fetchDirectory } from '../services/api';
import ApiCard from '../components/ApiCard';

const ITEMS_PER_PAGE = 24;

const ApiExplorer = ({ initialCategory = '', onViewDetails }) => {
  const [apis, setApis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [authFilter, setAuthFilter] = useState('');
  const [httpsFilter, setHttpsFilter] = useState('all'); // 'all' | 'secure' | 'insecure'

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);

  // Search Debounce Timeout Reference
  const searchTimeoutRef = useRef(null);

  // Sync initialCategory change from dashboard
  useEffect(() => {
    setSelectedCategory(initialCategory);
    setCurrentPage(1);
  }, [initialCategory]);

  // Load dataset
  useEffect(() => {
    const loadApis = async () => {
      try {
        setLoading(true);
        const data = await fetchDirectory();
        setApis(data.entries || []);
      } catch (err) {
        console.error(err);
        setError('Failed to download public API list directory. Is the API server running?');
      } finally {
        setLoading(false);
      }
    };
    loadApis();
  }, []);

  // Custom Debounce logic for search query
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearch(val);
      setCurrentPage(1);
    }, 300);
  };

  // Clean timeout on component unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  // Compute distinct categories list with counts
  const categoriesList = useMemo(() => {
    const counts = {};
    apis.forEach((api) => {
      if (api.Category) {
        counts[api.Category] = (counts[api.Category] || 0) + 1;
      }
    });

    return Object.entries(counts)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));
  }, [apis]);

  // Compute distinct Auth types list
  const authTypes = useMemo(() => {
    const types = new Set();
    apis.forEach((api) => {
      if (api.Auth) {
        types.add(api.Auth);
      } else {
        types.add('No Auth');
      }
    });
    return Array.from(types).filter(Boolean);
  }, [apis]);

  // Filtered entries memoized
  const filteredApis = useMemo(() => {
    return apis.filter((api) => {
      // 1. Search Query Filter
      if (debouncedSearch) {
        const query = debouncedSearch.toLowerCase();
        const matchesName = api.API?.toLowerCase().includes(query);
        const matchesDesc = api.Description?.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc) return false;
      }

      // 2. Category Filter
      if (selectedCategory && api.Category !== selectedCategory) {
        return false;
      }

      // 3. Auth Filter
      if (authFilter) {
        const checkAuth = api.Auth || 'No Auth';
        if (checkAuth !== authFilter) return false;
      }

      // 4. HTTPS Filter
      if (httpsFilter === 'secure' && !api.HTTPS) return false;
      if (httpsFilter === 'insecure' && api.HTTPS) return false;

      return true;
    });
  }, [apis, debouncedSearch, selectedCategory, authFilter, httpsFilter]);

  // Paginated subset
  const paginatedApis = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredApis.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredApis, currentPage]);

  const totalPages = Math.ceil(filteredApis.length / ITEMS_PER_PAGE);

  const resetFilters = () => {
    setSearchQuery('');
    setDebouncedSearch('');
    setSelectedCategory('');
    setAuthFilter('');
    setHttpsFilter('all');
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row">
      {/* Sidebar for Categories & Advanced Filters */}
      <aside className="w-full md:w-80 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-6 space-y-8 flex-shrink-0">
        
        {/* Sidebar Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-900 tracking-wider uppercase">Workspace Filters</h3>
          <button
            onClick={resetFilters}
            className="text-xs font-bold text-slate-400 hover:text-blue-600 transition-colors"
          >
            Clear All
          </button>
        </div>

        {/* Search Filter Input */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Keyword Search</label>
          <div className="relative">
            <input
              type="text"
              placeholder="Search APIs..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-700 focus:outline-none focus:bg-white focus:border-blue-500 transition-colors font-medium"
            />
            {searchQuery && (
              <button
                onClick={() => { setSearchQuery(''); setDebouncedSearch(''); }}
                className="absolute right-3 top-3 text-xs text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* HTTPS Protocols Toggle */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Protocol Type</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'secure', label: 'HTTPS' },
              { id: 'insecure', label: 'HTTP' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => { setHttpsFilter(opt.id); setCurrentPage(1); }}
                className={`py-1.5 px-3 rounded-lg text-xs font-bold text-center border transition-all ${
                  httpsFilter === opt.id
                    ? 'bg-blue-600 border-blue-500 text-white shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Auth Filters */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Authentication</label>
          <select
            value={authFilter}
            onChange={(e) => { setAuthFilter(e.target.value); setCurrentPage(1); }}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-700 focus:outline-none focus:bg-white focus:border-blue-500 transition-colors font-semibold"
          >
            <option value="">All Auth Methods</option>
            {authTypes.map((type) => (
              <option key={type} value={type === 'No Auth' ? '' : type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Categories List */}
        <div className="space-y-3">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Categories</label>
          <div className="space-y-1 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
            <button
              onClick={() => { setSelectedCategory(''); setCurrentPage(1); }}
              className={`w-full flex items-center justify-between py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                !selectedCategory
                  ? 'bg-blue-50 border border-blue-100/50 text-blue-600 font-extrabold'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <span>All Categories</span>
              <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-slate-500 font-bold">
                {apis.length}
              </span>
            </button>
            
            {categoriesList.map((cat) => (
              <button
                key={cat.name}
                onClick={() => { setSelectedCategory(cat.name); setCurrentPage(1); }}
                className={`w-full flex items-center justify-between py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                  selectedCategory === cat.name
                    ? 'bg-blue-50 border border-blue-100/50 text-blue-600 font-extrabold'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`}
              >
                <span className="truncate pr-2">{cat.name}</span>
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-slate-500 font-bold">
                  {cat.count}
                </span>
              </button>
            ))}
          </div>
        </div>

      </aside>

      {/* Main Workspace Area */}
      <main className="flex-1 p-6 md:p-8 space-y-6">
        
        {/* Workspace Toolbar Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">API Workspace</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing <span className="text-blue-600 font-bold">{filteredApis.length}</span> matching entries
            </p>
          </div>

          {/* Active filter Tags indicators */}
          {(selectedCategory || authFilter || httpsFilter !== 'all' || debouncedSearch) && (
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active:</span>
              {selectedCategory && (
                <span className="bg-white text-slate-700 border border-slate-200 text-[10px] px-2 py-1 rounded-md flex items-center space-x-1 shadow-sm font-semibold">
                  <span>{selectedCategory}</span>
                  <button onClick={() => setSelectedCategory('')} className="hover:text-red-500 ml-1">✕</button>
                </span>
              )}
              {debouncedSearch && (
                <span className="bg-white text-slate-700 border border-slate-200 text-[10px] px-2 py-1 rounded-md flex items-center space-x-1 shadow-sm font-semibold">
                  <span>"{debouncedSearch}"</span>
                  <button onClick={() => { setSearchQuery(''); setDebouncedSearch(''); }} className="hover:text-red-500 ml-1">✕</button>
                </span>
              )}
              {authFilter && (
                <span className="bg-white text-slate-700 border border-slate-200 text-[10px] px-2 py-1 rounded-md flex items-center space-x-1 shadow-sm font-semibold">
                  <span>Auth: {authFilter}</span>
                  <button onClick={() => setAuthFilter('')} className="hover:text-red-500 ml-1">✕</button>
                </span>
              )}
              {httpsFilter !== 'all' && (
                <span className="bg-white text-slate-700 border border-slate-200 text-[10px] px-2 py-1 rounded-md flex items-center space-x-1 shadow-sm font-semibold">
                  <span>{httpsFilter === 'secure' ? 'HTTPS Only' : 'HTTP Only'}</span>
                  <button onClick={() => setHttpsFilter('all')} className="hover:text-red-500 ml-1">✕</button>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Load Status & Content Render */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-white border border-slate-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20 max-w-md mx-auto space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto text-xl border border-red-200">⚠️</div>
            <p className="text-slate-750 font-bold">{error}</p>
            <p className="text-xs text-slate-500 leading-relaxed">Please make sure the backend database and API server processes are running successfully in terminal sessions.</p>
          </div>
        ) : paginatedApis.length === 0 ? (
          <div className="text-center py-24 max-w-md mx-auto space-y-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm animate-fadeIn">
            <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-200 text-slate-400 flex items-center justify-center mx-auto text-xl">🔍</div>
            <p className="text-slate-800 font-bold">No APIs Matched Your Query</p>
            <p className="text-xs text-slate-500">Try modifying keyword searches, expanding authentication schemas, or clearing active categorical parameters.</p>
            <button
              onClick={resetFilters}
              className="mt-2 text-xs font-bold px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors shadow-sm"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Grid Container */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedApis.map((api, idx) => (
                <ApiCard key={`${api.API}-${idx}`} api={api} onViewDetails={onViewDetails} />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-200 pt-6 mt-8">
                <span className="text-xs text-slate-500 font-semibold">
                  Page {currentPage} of {totalPages}
                </span>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white border border-slate-200 hover:border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm text-slate-700"
                  >
                    Previous
                  </button>

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white border border-slate-200 hover:border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm text-slate-700"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}

      </main>
    </div>
  );
};

export default ApiExplorer;
