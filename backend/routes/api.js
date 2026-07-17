const express = require('express');
const axios = require('axios');
const router = express.Router();

const Favorite = require('../models/Favorite');
const History = require('../models/History');
const Note = require('../models/Note');

// Primary dataset URL for public APIs
const DIRECTORY_URL = 'https://public-api-lists.github.io/public-api-lists/api/all.json';

// Light in-memory cache for the directory to avoid rate limiting and improve response speed
let directoryCache = null;
let cacheExpiry = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

/**
 * GET /api/directory
 * Live fetches the directory list of public APIs with a 5-minute fallback cache.
 */
router.get('/directory', async (req, res) => {
  try {
    const now = Date.now();
    if (directoryCache && cacheExpiry && now < cacheExpiry) {
      return res.status(200).json({
        source: 'cache',
        count: directoryCache.length,
        entries: directoryCache,
      });
    }

    const response = await axios.get(DIRECTORY_URL, { timeout: 10000 });
    
    // Check if response matches expectations
    if (response.data && (Array.isArray(response.data) || response.data.entries)) {
      const entries = Array.isArray(response.data) ? response.data : response.data.entries;
      
      // Transform incoming new public-api-lists schemas (name, url, description) 
      // into original expected frontend client keys (API, Link, Description)
      const transformedEntries = entries.map(item => ({
        API: item.name || item.API || '',
        Description: item.description || item.Description || '',
        Auth: item.auth || item.Auth || '',
        HTTPS: item.https !== undefined ? item.https : (item.HTTPS !== undefined ? item.HTTPS : false),
        Cors: item.cors || item.Cors || '',
        Link: item.url || item.Link || '',
        Category: item.category || item.Category || 'General'
      }));

      directoryCache = transformedEntries;
      cacheExpiry = now + CACHE_DURATION;

      return res.status(200).json({
        source: 'live',
        count: transformedEntries.length,
        entries: transformedEntries,
      });
    } else {
      throw new Error('Invalid data format received from mirror');
    }
  } catch (error) {
    console.error('Error fetching API directory:', error.message);
    
    // If external fetch fails, fallback to cached data even if expired
    if (directoryCache) {
      return res.status(200).json({
        source: 'expired-cache-fallback',
        count: directoryCache.length,
        entries: directoryCache,
        warning: 'Live fetch failed, returning stale cache',
      });
    }

    return res.status(502).json({
      error: 'Bad Gateway',
      message: 'Failed to fetch the live API directory list from repository mirror',
      details: error.message,
    });
  }
});

/**
 * POST /api/proxy
 * Proxies API requests server-side to prevent client-side CORS issues.
 */
router.post('/proxy', async (req, res) => {
  const { endpoint, method = 'GET', data = null, headers = {} } = req.body;

  if (!endpoint) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Target endpoint string is required in request body',
    });
  }

  // Simple URL Validation
  try {
    new URL(endpoint);
  } catch (e) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid target URL format provided',
    });
  }

  try {
    const response = await axios({
      method: method.toUpperCase(),
      url: endpoint,
      data: data,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'API-Explorer-Backend/1.0',
        ...headers,
      },
      timeout: 10000, // 10 seconds timeout
    });

    return res.status(response.status).json(response.data);
  } catch (error) {
    console.error(`Proxy request error for ${endpoint}:`, error.message);

    if (error.response) {
      // The request was made and the server responded with a status code outside the 2xx range
      return res.status(error.response.status).json({
        error: 'Proxy Target Error',
        message: `External server responded with status code ${error.response.status}`,
        details: error.response.data,
      });
    } else if (error.request) {
      // The request was made but no response was received
      return res.status(504).json({
        error: 'Proxy Gateway Timeout',
        message: 'No response received from the external server',
      });
    } else {
      // Something happened in setting up the request that triggered an Error
      return res.status(500).json({
        error: 'Proxy Server Error',
        message: 'Failed to dispatch proxy request',
        details: error.message,
      });
    }
  }
});

/**
 * GET /api/favorites
 * Lists all user bookmarked APIs.
 */
router.get('/favorites', async (req, res) => {
  try {
    const favorites = await Favorite.find().sort({ createdAt: -1 });
    return res.status(200).json(favorites);
  } catch (error) {
    return res.status(500).json({ error: 'Database Error', message: error.message });
  }
});

/**
 * POST /api/favorites
 * Saves an API to the user's bookmarks list (upserts by endpoint URL).
 */
router.post('/favorites', async (req, res) => {
  const { apiName, category, endpoint, description } = req.body;
  if (!apiName || !endpoint) {
    return res.status(400).json({ error: 'Bad Request', message: 'apiName and endpoint are required' });
  }
  try {
    const favorite = await Favorite.findOneAndUpdate(
      { endpoint },
      { apiName, category, description, createdAt: Date.now() },
      { upsert: true, new: true }
    );
    return res.status(200).json(favorite);
  } catch (error) {
    return res.status(500).json({ error: 'Database Error', message: error.message });
  }
});

/**
 * DELETE /api/favorites
 * Removes an API from the bookmarks list.
 */
router.delete('/favorites', async (req, res) => {
  const { endpoint } = req.body.endpoint ? req.body : req.query;
  if (!endpoint) {
    return res.status(400).json({ error: 'Bad Request', message: 'endpoint parameter is required' });
  }
  try {
    const result = await Favorite.findOneAndDelete({ endpoint });
    if (!result) {
      return res.status(404).json({ error: 'Not Found', message: 'Bookmark item not found' });
    }
    return res.status(200).json({ message: 'Favorite successfully deleted', deleted: result });
  } catch (error) {
    return res.status(500).json({ error: 'Database Error', message: error.message });
  }
});

/**
 * GET /api/history
 * Lists up to 50 of the user's recently visited endpoints.
 */
router.get('/history', async (req, res) => {
  try {
    const history = await History.find().sort({ lastViewedAt: -1 }).limit(50);
    return res.status(200).json(history);
  } catch (error) {
    return res.status(500).json({ error: 'Database Error', message: error.message });
  }
});

/**
 * POST /api/history
 * Logs a new visit to an API endpoint.
 */
router.post('/history', async (req, res) => {
  const { apiName, endpoint } = req.body;
  if (!apiName || !endpoint) {
    return res.status(400).json({ error: 'Bad Request', message: 'apiName and endpoint are required' });
  }
  try {
    const entry = await History.findOneAndUpdate(
      { endpoint },
      { apiName, lastViewedAt: Date.now() },
      { upsert: true, new: true }
    );
    return res.status(200).json(entry);
  } catch (error) {
    return res.status(500).json({ error: 'Database Error', message: error.message });
  }
});

/**
 * GET /api/notes
 * Retrieves user annotations/notes for a specific API endpoint.
 */
router.get('/notes', async (req, res) => {
  const { endpoint } = req.query;
  if (!endpoint) {
    return res.status(400).json({ error: 'Bad Request', message: 'endpoint query parameter is required' });
  }
  try {
    const note = await Note.findOne({ apiEndpoint: endpoint });
    if (!note) {
      return res.status(200).json({ message: 'No note found', noteText: '' });
    }
    return res.status(200).json(note);
  } catch (error) {
    return res.status(500).json({ error: 'Database Error', message: error.message });
  }
});

/**
 * POST /api/notes & PUT /api/notes
 * Upserts custom user notes matching a target endpoint URL.
 */
const saveNoteHandler = async (req, res) => {
  const { apiEndpoint, noteText } = req.body;
  if (!apiEndpoint || noteText === undefined) {
    return res.status(400).json({ error: 'Bad Request', message: 'apiEndpoint and noteText are required' });
  }
  try {
    const note = await Note.findOneAndUpdate(
      { apiEndpoint },
      { noteText, updatedAt: Date.now() },
      { upsert: true, new: true }
    );
    return res.status(200).json(note);
  } catch (error) {
    return res.status(500).json({ error: 'Database Error', message: error.message });
  }
};
router.post('/notes', saveNoteHandler);
router.put('/notes', saveNoteHandler);

module.exports = router;
