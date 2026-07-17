import React, { useEffect, useState } from 'react';
import { 
  fetchNote, 
  saveNote, 
  fetchFavorites, 
  saveFavorite, 
  deleteFavorite,
  logHistory,
  proxyRequest
} from '../services/api';

const formatResponsePayload = (payload) => {
  if (payload === null || payload === undefined) return '';
  if (typeof payload === 'object') {
    return JSON.stringify(payload, null, 2);
  }
  if (typeof payload === 'string') {
    try {
      const parsed = JSON.parse(payload);
      return JSON.stringify(parsed, null, 2);
    } catch (e) {
      // Cleanly replace literal escapes for newline, tabs, and quotes
      return payload
        .replace(/\\n/g, '\n')
        .replace(/\\t/g, '\t')
        .replace(/\\"/g, '"')
        .replace(/\\'/g, "'");
    }
  }
  return String(payload);
};

const ApiDetails = ({ api, onBack }) => {
  const { API, Description, Auth, HTTPS, Cors, Link, Category } = api;

  // Favorites & History States
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  // Notes States
  const [note, setNote] = useState('');
  const [noteLoading, setNoteLoading] = useState(true);
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteStatus, setNoteStatus] = useState('');

  // Sandbox States
  const [sandboxMethod, setSandboxMethod] = useState('GET');
  const [sandboxBody, setSandboxBody] = useState('');
  const [sandboxResponse, setSandboxResponse] = useState(null);
  const [sandboxLoading, setSandboxLoading] = useState(false);
  const [sandboxError, setSandboxError] = useState(null);

  // Load active notes, favorite status and log visit on mount
  useEffect(() => {
    const initializeData = async () => {
      try {
        // Log to history
        await logHistory({ apiName: API, endpoint: Link });

        // Load Note
        setNoteLoading(true);
        const noteData = await fetchNote(Link);
        setNote(noteData.noteText || '');
      } catch (err) {
        console.error('Error loading API annotations:', err);
      } finally {
        setNoteLoading(false);
      }

      try {
        // Load Favorites to verify bookmark status
        const favoritesList = await fetchFavorites();
        const found = favoritesList.some((fav) => fav.endpoint === Link);
        setIsFavorite(found);
      } catch (err) {
        console.error('Error checking favorite status:', err);
      }
    };

    initializeData();
  }, [Link, API]);

  const handleToggleFavorite = async () => {
    setFavoriteLoading(true);
    try {
      if (isFavorite) {
        await deleteFavorite(Link);
        setIsFavorite(false);
      } else {
        await saveFavorite({
          apiName: API,
          category: Category,
          endpoint: Link,
          description: Description
        });
        setIsFavorite(true);
      }
    } catch (err) {
      console.error('Error updating bookmarks:', err);
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleSaveNote = async () => {
    setNoteSaving(true);
    setNoteStatus('');
    try {
      await saveNote(Link, note);
      setNoteStatus('Saved successfully!');
      setTimeout(() => setNoteStatus(''), 2500);
    } catch (err) {
      console.error('Error saving note:', err);
      setNoteStatus('Failed to save.');
    } finally {
      setNoteSaving(false);
    }
  };

  const handleSendSandboxRequest = async () => {
    setSandboxLoading(true);
    setSandboxError(null);
    setSandboxResponse(null);

    let parsedBody = null;
    if (sandboxBody && ['POST', 'PUT', 'PATCH'].includes(sandboxMethod)) {
      try {
        parsedBody = JSON.parse(sandboxBody);
      } catch (e) {
        setSandboxError('Invalid JSON format in Request Body');
        setSandboxLoading(false);
        return;
      }
    }

    try {
      const data = await proxyRequest(Link, sandboxMethod, parsedBody);
      setSandboxResponse(data);
    } catch (err) {
      console.error('Sandbox request failed:', err);
      setSandboxError(
        err.response?.data?.message || 
        err.response?.data?.error || 
        err.message || 
        'Sandbox target returned an error response.'
      );
      if (err.response?.data) {
        setSandboxResponse(err.response.data);
      }
    } finally {
      setSandboxLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 px-6 py-12 animate-fadeIn">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Navigation Toolbar */}
        <button
          onClick={onBack}
          className="inline-flex items-center space-x-2 text-sm text-slate-500 hover:text-slate-900 transition-colors font-bold"
        >
          <span>←</span>
          <span>Back to Workspace</span>
        </button>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Column 1: API Metadata & Notes */}
          <div className="space-y-6 lg:col-span-1">
            
            {/* Metadata Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
              <div className="space-y-2">
                <span className="bg-blue-50 border border-blue-100 text-blue-750 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider">
                  {Category}
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 pt-2 leading-tight">{API}</h3>
                <p className="text-xs text-slate-600 leading-relaxed pt-1">{Description}</p>
              </div>

              {/* Specification Table */}
              <div className="border-t border-slate-100 pt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-bold">HTTPS Protocol</span>
                  <span className={`font-bold ${HTTPS ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {HTTPS ? 'Secure (Supported)' : 'Insecure (HTTP)'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-bold">Authentication</span>
                  <span className="text-slate-700 font-semibold">{Auth || 'None Required'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-bold">CORS Mode</span>
                  <span className="text-slate-700 font-semibold">{Cors || 'Unknown'}</span>
                </div>
                <div className="pt-2">
                  <span className="text-slate-500 font-bold block pb-1">API Base URL</span>
                  <a
                    href={Link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-500 break-all font-mono hover:underline text-[11px] font-semibold"
                  >
                    {Link}
                  </a>
                </div>
              </div>

              {/* Toggle Favorite Button */}
              <button
                onClick={handleToggleFavorite}
                disabled={favoriteLoading}
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isFavorite
                    ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-500/10'
                    : 'bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {favoriteLoading ? 'Syncing...' : isFavorite ? '★ Bookmarked' : '☆ Bookmark API'}
              </button>
            </div>

            {/* User Notes Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Personal Notes</h4>
                <p className="text-[11px] text-slate-500">Record configurations or annotations. Saved dynamically to MongoDB.</p>
              </div>

              {noteLoading ? (
                <div className="h-32 bg-slate-50 rounded-xl animate-pulse" />
              ) : (
                <div className="space-y-3">
                  <textarea
                    rows="5"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Write custom notes about this API..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500 font-sans resize-none font-medium"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-semibold">{noteStatus}</span>
                    <button
                      onClick={handleSaveNote}
                      disabled={noteSaving}
                      className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                    >
                      {noteSaving ? 'Saving...' : 'Save Annotation'}
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Column 2 & 3: Live Testing Sandbox */}
          <div className="lg:col-span-2 space-y-6">
            
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col min-h-[500px] justify-between">
              
              <div className="space-y-6">
                {/* Sandbox Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-bold text-lg text-slate-900">Live Testing Sandbox</h3>
                    <p className="text-xs text-slate-500">Trigger test requests to this endpoint via our secure backend proxy</p>
                  </div>
                  <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-100 text-[10px] text-emerald-700 font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>CORS Bypassed</span>
                  </div>
                </div>

                {/* Request configuration form */}
                <div className="space-y-4">
                  <div className="flex gap-4">
                    {/* Method Selector */}
                    <div className="w-28 flex-shrink-0">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block pb-1.5">Method</label>
                      <select
                        value={sandboxMethod}
                        onChange={(e) => setSandboxMethod(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500 transition-colors font-bold"
                      >
                        <option>GET</option>
                        <option>POST</option>
                        <option>PUT</option>
                        <option>DELETE</option>
                      </select>
                    </div>

                    {/* Endpoint display */}
                    <div className="flex-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block pb-1.5">Request URL</label>
                      <div className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-600 font-mono select-all truncate font-semibold">
                        {Link}
                      </div>
                    </div>
                  </div>

                  {/* POST Request body field if applicable */}
                  {['POST', 'PUT'].includes(sandboxMethod) && (
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Request Body (JSON)</label>
                      <textarea
                        rows="4"
                        value={sandboxBody}
                        onChange={(e) => setSandboxBody(e.target.value)}
                        placeholder='{ "key": "value" }'
                        className="w-full bg-slate-55 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500 font-mono font-medium"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-6">
                <button
                  onClick={handleSendSandboxRequest}
                  disabled={sandboxLoading}
                  className={`w-full py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition-all duration-300 ${
                    sandboxLoading 
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                      : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-blue-500/10'
                  }`}
                >
                  {sandboxLoading ? 'Executing request in proxy...' : '⚡ Send Test Request'}
                </button>
              </div>

              {/* Response Section */}
              <div className="mt-8 border-t border-slate-100 pt-6 flex-1 flex flex-col justify-start">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block pb-3">Response Payload</label>
                
                {/* Light SaaS code layout panel */}
                <div className="w-full bg-slate-50 border border-slate-250/70 rounded-xl p-4 min-h-[250px] max-h-[400px] overflow-y-auto flex flex-col justify-start shadow-inner">
                  
                  {sandboxLoading ? (
                    <div className="space-y-3 animate-pulse px-4">
                      <div className="h-4 bg-slate-200 rounded w-1/3" />
                      <div className="h-4 bg-slate-200 rounded w-2/3" />
                      <div className="h-4 bg-slate-200 rounded w-full" />
                      <div className="h-4 bg-slate-200 rounded w-1/2" />
                    </div>
                  ) : sandboxError ? (
                    <div className="text-center py-6 space-y-2">
                      <span className="text-red-650 font-bold block text-sm">Target Request Failed</span>
                      <p className="text-xs text-red-700 font-mono whitespace-pre-wrap break-words">{sandboxError}</p>
                    </div>
                  ) : sandboxResponse ? (
                    <pre className="overflow-auto max-h-96 whitespace-pre-wrap break-all p-4 rounded-lg border border-slate-200 font-mono text-xs sm:text-sm text-slate-800 tracking-wide leading-relaxed select-text text-left">
                      {formatResponsePayload(sandboxResponse)}
                    </pre>
                  ) : (
                    <div className="text-center text-slate-500 py-12 flex-1 flex flex-col justify-center">
                      <p className="text-xs font-semibold">Click Send Test Request to initiate a server-side proxy Axios load.</p>
                      <p className="text-[10px] text-slate-400 mt-1">Raw response outputs will appear formatted here.</p>
                    </div>
                  )}

                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default ApiDetails;
