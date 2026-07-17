import React from 'react';

const ApiCard = ({ api, onViewDetails }) => {
  const { API, Description, Auth, HTTPS, Cors, Link, Category } = api;

  return (
    <div className="group relative bg-white border border-slate-200 rounded-2xl p-5 hover:border-blue-500/40 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-300 flex flex-col justify-between h-64 overflow-hidden">
      {/* Subtle Glow Effect on Hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      <div className="space-y-3 z-10">
        {/* Category & Badges */}
        <div className="flex items-center justify-between text-[11px] font-bold tracking-wider uppercase text-slate-500">
          <span className="bg-blue-50/80 text-blue-700 px-2.5 py-1 rounded-md border border-blue-100/50 max-w-[150px] truncate">
            {Category}
          </span>
          <div className="flex items-center space-x-1.5">
            {HTTPS && (
              <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/50 font-bold">
                HTTPS
              </span>
            )}
            {Auth && Auth !== 'No' && (
              <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/50 font-bold truncate max-w-[70px]">
                {Auth}
              </span>
            )}
          </div>
        </div>

        {/* API Title */}
        <h4 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors duration-200 truncate">
          {API}
        </h4>

        {/* Description */}
        <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
          {Description || 'No description available for this public directory listing.'}
        </p>
      </div>

      {/* Footer / Call To Actions */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-4 z-10">
        <a
          href={Link}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-slate-400 hover:text-slate-600 underline truncate max-w-[150px] font-medium"
          onClick={(e) => e.stopPropagation()}
        >
          {Link ? new URL(Link).hostname : 'View Source'}
        </a>

        <button
          onClick={() => onViewDetails && onViewDetails(api)}
          className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 border border-blue-100 group-hover:border-blue-600"
        >
          View Details
        </button>
      </div>
    </div>
  );
};

export default ApiCard;
