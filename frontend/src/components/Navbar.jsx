import React from 'react';

const Navbar = ({ currentPage, onNavigate }) => {
  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/90 border-b border-slate-200 px-6 py-4 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand / Logo */}
        <div
          onClick={() => onNavigate('dashboard')}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center shadow-md shadow-blue-500/10 group-hover:scale-105 transition-transform duration-200">
            <span className="text-white font-bold text-xl">A</span>
          </div>
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
              API Explorer
            </h1>
            <p className="text-[10px] text-slate-500 font-semibold tracking-widest uppercase">
              Strategy 1 • Live Fetch
            </p>
          </div>
        </div>

        {/* Links */}
        <div className="flex items-center space-x-6 text-sm">
          <button
            onClick={() => onNavigate('dashboard')}
            className={`transition-colors duration-200 font-medium ${
              currentPage === 'dashboard'
                ? 'text-blue-600 font-semibold'
                : 'text-slate-600 hover:text-blue-600'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => onNavigate('explorer')}
            className={`transition-colors duration-200 font-medium ${
              currentPage === 'explorer'
                ? 'text-blue-600 font-semibold'
                : 'text-slate-600 hover:text-blue-600'
            }`}
          >
            Workspace
          </button>
          <button
            onClick={() => onNavigate('favorites')}
            className={`transition-colors duration-200 font-medium ${
              currentPage === 'favorites'
                ? 'text-blue-600 font-semibold'
                : 'text-slate-600 hover:text-blue-600'
            }`}
          >
            Bookmarks
          </button>
          <button
            onClick={() => onNavigate('history')}
            className={`transition-colors duration-200 font-medium ${
              currentPage === 'history'
                ? 'text-blue-600 font-semibold'
                : 'text-slate-600 hover:text-blue-600'
            }`}
          >
            History
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
