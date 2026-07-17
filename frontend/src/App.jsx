import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import ApiExplorer from './pages/ApiExplorer';
import ApiDetails from './pages/ApiDetails';
import FavoritesPage from './pages/FavoritesPage';
import HistoryPage from './pages/HistoryPage';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [explorerCategory, setExplorerCategory] = useState('');
  const [activeApi, setActiveApi] = useState(null);
  const [previousPage, setPreviousPage] = useState('explorer');

  const handleNavigate = (page, category = '') => {
    setCurrentPage(page);
    setExplorerCategory(category);
    setActiveApi(null);
  };

  const handleViewApiDetails = (api, fromPage = 'explorer') => {
    setActiveApi(api);
    setPreviousPage(fromPage);
    setCurrentPage('details');
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <Dashboard onNavigateToExplorer={(cat) => handleNavigate('explorer', cat)} />
        );
      case 'explorer':
        return (
          <ApiExplorer
            initialCategory={explorerCategory}
            onViewDetails={(api) => handleViewApiDetails(api, 'explorer')}
          />
        );
      case 'favorites':
        return (
          <FavoritesPage onViewDetails={(api) => handleViewApiDetails(api, 'favorites')} />
        );
      case 'history':
        return (
          <HistoryPage onViewDetails={(api) => handleViewApiDetails(api, 'history')} />
        );
      case 'details':
        return activeApi ? (
          <ApiDetails
            api={activeApi}
            onBack={() => {
              // Go back to whichever page we came from
              setCurrentPage(previousPage);
              setActiveApi(null);
            }}
          />
        ) : (
          <div className="text-center py-20 text-slate-500">
            No API details selected. Please visit the workspace.
          </div>
        );
      default:
        return <Dashboard onNavigateToExplorer={(cat) => handleNavigate('explorer', cat)} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased">
      {/* Navbar */}
      <Navbar currentPage={currentPage} onNavigate={(page) => handleNavigate(page, '')} />

      {/* Main Content Area */}
      <main className="flex-1">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4">
          <p>© {new Date().getFullYear()} Public API Explorer. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
