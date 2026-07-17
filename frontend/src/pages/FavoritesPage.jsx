import React, { useEffect, useState } from 'react';
import { fetchFavorites } from '../services/api';
import ApiCard from '../components/ApiCard';

const FavoritesPage = ({ onViewDetails }) => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadFavorites = async () => {
    try {
      setLoading(true);
      const data = await fetchFavorites();
      setFavorites(data);
    } catch (err) {
      console.error(err);
      setError('Unable to load bookmarks. Is the database connected?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 px-6 py-12 animate-fadeIn">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900">Bookmarked APIs</h2>
          <p className="text-xs text-slate-500 mt-1 font-semibold">Your personalized collection of saved endpoints</p>
        </div>

        {/* List render */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 bg-white border border-slate-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-white border border-slate-200 rounded-2xl max-w-md mx-auto p-6 space-y-3 shadow-sm">
            <p className="text-red-600 font-semibold text-sm">{error}</p>
            <button
              onClick={loadFavorites}
              className="px-4 py-1.5 bg-blue-50 border border-blue-200 text-blue-600 text-xs font-bold rounded-lg hover:bg-blue-100 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-24 bg-white border border-dashed border-slate-300 rounded-2xl max-w-lg mx-auto p-6 space-y-4 shadow-sm animate-fadeIn">
            <span className="text-4xl text-slate-300">☆</span>
            <p className="text-slate-800 font-bold">No Bookmarked APIs Yet</p>
            <p className="text-xs text-slate-500 max-w-xs mx-auto font-medium">Explore public listings in the Workspace and click "Bookmark API" to add items here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((fav) => {
              // Convert database model schema keys into expected client representation for ApiCard compatibility
              const clientApi = {
                API: fav.apiName,
                Category: fav.category || 'General',
                Link: fav.endpoint,
                Description: fav.description,
                Auth: '',
                HTTPS: true
              };

              return (
                <ApiCard
                  key={fav._id}
                  api={clientApi}
                  onViewDetails={onViewDetails}
                />
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default FavoritesPage;
