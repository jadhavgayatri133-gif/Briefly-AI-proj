
'use strict';

const mongoose = require('mongoose');

const projectVersionSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    versionNumber: {
      type: Number,
      required: true
    },
    reason: {
      type: String,
      default: 'Project Updated',
      trim: true
    },
    snapshot: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    }
  },
  {
    timestamps: true
  }
);

projectVersionSchema.index(
  { projectId: 1, versionNumber: 1 },
  { unique: true }
);

module.exports = mongoose.model('ProjectVersion', projectVersionSchema);
