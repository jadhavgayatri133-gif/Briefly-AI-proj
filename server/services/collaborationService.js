
'use strict';

const crypto = require('crypto');
const mongoose = require('mongoose');
const Project = require('../models/Project');
const User = require('../models/User');

function createError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function validateId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createError(400, 'Invalid ID.');
  }
}

async function findProject(projectId) {
  validateId(projectId);

  const project = await Project.findById(projectId);

  if (!project) {
    throw createError(404, 'Project not found.');
  }

  return project;
}

function isOwner(project, userId) {
  return String(project.userId) === String(userId);
}

function isCollaborator(project, userId) {
  return project.collaborators.some(
    (item) => String(item.userId) === String(userId)
  );
}

async function findMemberProject(projectId, userId) {
  const project = await findProject(projectId);

  if (!isOwner(project, userId) && !isCollaborator(project, userId)) {
    throw createError(403, 'You do not have access to this project.');
  }

  return project;
}

async function addCollaborator(projectId, ownerId, email) {
  const project = await findProject(projectId);

  if (!isOwner(project, ownerId)) {
    throw createError(403, 'Only the project owner can add reviewers.');
  }

  const normalizedEmail = String(email || '').trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw createError(400, 'Enter a valid email address.');
  }

  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    throw createError(404, 'No registered user found with this email.');
  }

  if (String(user._id) === String(ownerId)) {
    throw createError(400, 'You are already the project owner.');
  }

  if (isCollaborator(project, user._id)) {
    throw createError(409, 'This user is already a reviewer.');
  }

  if (project.collaborators.length >= 10) {
    throw createError(400, 'Maximum 10 reviewers are allowed.');
  }

  project.collaborators.push({
    userId: user._id,
    email: user.email,
    role: 'reviewer'
  });

  await project.save();

  return project.collaborators;
}

async function listCollaborators(projectId, userId) {
  const project = await findMemberProject(projectId, userId);

  return project.collaborators;
}

async function removeCollaborator(projectId, ownerId, collaboratorId) {
  const project = await findProject(projectId);

  if (!isOwner(project, ownerId)) {
    throw createError(403, 'Only the project owner can remove reviewers.');
  }

  validateId(collaboratorId);

  const before = project.collaborators.length;

  project.collaborators = project.collaborators.filter(
    (item) => String(item.userId) !== String(collaboratorId)
  );

  if (project.collaborators.length === before) {
    throw createError(404, 'Reviewer not found.');
  }

  await project.save();

  return project.collaborators;
}

async function getSharedProject(projectId, userId) {
  const project = await findMemberProject(projectId, userId);

  return {
    _id: project._id,
    projectTitle: project.projectTitle,
    projectOverview: project.projectOverview,
    brief: project.brief,
    confirmedRequirements: project.confirmedRequirements,
    unclearRequirements: project.unclearRequirements,
    missingRequirements: project.missingRequirements,
    readinessStatus: project.readinessStatus,
    userId: project.userId
  };
}

async function addReviewComment(projectId, user, payload) {
  const project = await findMemberProject(projectId, user.id);

  const comment = String(payload.comment || '').trim();

  if (!comment || comment.length > 2000) {
    throw createError(400, 'Comment must contain 1–2000 characters.');
  }

  const type = payload.type === 'suggestion' ? 'suggestion' : 'comment';

  project.reviewComments.push({
    userId: user.id,
    authorName: user.name || user.email,
    requirementId: payload.requirementId || null,
    comment,
    type
  });

  await project.save();

  return project.reviewComments[project.reviewComments.length - 1];
}

async function listReviewComments(projectId, userId) {
  const project = await findMemberProject(projectId, userId);
  return project.reviewComments;
}

async function updateCommentStatus(projectId, ownerId, commentId, status) {
  const project = await findProject(projectId);

  if (!isOwner(project, ownerId)) {
    throw createError(403, 'Only the project owner can resolve comments.');
  }

  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    throw createError(400, 'Invalid comment ID.');
  }

  if (!['open', 'accepted', 'rejected'].includes(status)) {
    throw createError(400, 'Invalid comment status.');
  }

  const comment = project.reviewComments.id(commentId);

  if (!comment) {
    throw createError(404, 'Comment not found.');
  }

  comment.status = status;
  await project.save();

  return comment;
}

async function createClientReviewLink(projectId, ownerId, clientEmail) {
  const project = await findProject(projectId);

  if (!isOwner(project, ownerId)) {
    throw createError(403, 'Only the project owner can request client approval.');
  }

  const email = String(clientEmail || '').trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createError(400, 'Enter a valid client email address.');
  }

  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  project.clientReview = {
    tokenHash,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    status: 'pending',
    clientEmail: email,
    feedback: '',
    reviewedAt: null
  };

  await project.save();

  return { token };
}

async function getPublicClientReview(token) {
  if (!/^[a-f0-9]{64}$/i.test(String(token || ''))) {
    throw createError(404, 'Review link is invalid or expired.');
  }

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const project = await Project.findOne({
    'clientReview.tokenHash': tokenHash,
    'clientReview.expiresAt': { $gt: new Date() },
    'clientReview.status': 'pending'
  }).select('+clientReview.tokenHash');

  if (!project) {
    throw createError(404, 'Review link is invalid or expired.');
  }

  return {
    projectTitle: project.projectTitle,
    brief: project.brief,
    status: project.clientReview.status
  };
}

async function submitClientDecision(token, decision, feedback) {
  if (!/^[a-f0-9]{64}$/i.test(String(token || ''))) {
    throw createError(404, 'Review link is invalid or expired.');
  }

  if (!['approved', 'changes_requested'].includes(decision)) {
    throw createError(400, 'Invalid review decision.');
  }

  const message = String(feedback || '').trim();

  if (message.length > 2000) {
    throw createError(400, 'Feedback cannot exceed 2000 characters.');
  }

  if (decision === 'changes_requested' && !message) {
    throw createError(400, 'Please describe the changes you need.');
  }

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const project = await Project.findOne({
    'clientReview.tokenHash': tokenHash,
    'clientReview.expiresAt': { $gt: new Date() },
    'clientReview.status': 'pending'
  }).select('+clientReview.tokenHash');

  if (!project) {
    throw createError(404, 'Review link is invalid, expired, or already used.');
  }

  project.clientReview.status = decision;
  project.clientReview.feedback = message;
  project.clientReview.reviewedAt = new Date();

  await project.save();

  return { status: project.clientReview.status };
}

module.exports = {
  addCollaborator,
  listCollaborators,
  removeCollaborator,
  getSharedProject,
  addReviewComment,
  listReviewComments,
  updateCommentStatus,
  createClientReviewLink,
  getPublicClientReview,
  submitClientDecision
};
