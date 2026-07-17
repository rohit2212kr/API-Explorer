const mongoose = require('mongoose');

const HistorySchema = new mongoose.Schema({
  apiName: {
    type: String,
    required: true,
    trim: true,
  },
  endpoint: {
    type: String,
    required: true,
    trim: true,
  },
  lastViewedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('History', HistorySchema);
