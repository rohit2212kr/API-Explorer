const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema({
  apiEndpoint: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  noteText: {
    type: String,
    required: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt date before saving
NoteSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Note', NoteSchema);
