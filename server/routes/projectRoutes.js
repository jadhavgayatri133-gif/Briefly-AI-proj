
'use strict';

const { aiLimiter } = require('../middleware/rateLimiter');
const express = require('express');
const projectController = require('../controllers/projectController');
const collaborationController = require('../controllers/collaborationController');
const { requireAuth } = require('../middleware/authMiddleware');
const {
  validateRequestText,
  validateAnswerBody,
  requireDatabase
} = require('../middleware/validator');

const router = express.Router();

// Public client review routes (login required nahi)
router.get(
  '/client-review/:token',
  requireDatabase,
  collaborationController.getPublicClientReview
);

router.post(
  '/client-review/:token/decision',
  requireDatabase,
  collaborationController.submitClientDecision
);

// All project routes below require authentication
router.use('/projects', requireDatabase, requireAuth);

// Existing project routes
// Project Brief Version History
router.get(
  '/projects/:id/versions/compare',
  projectController.compareVersions
);

router.get(
  '/projects/:id/versions',
  projectController.getVersions
);

router.post(
  '/projects/:id/versions/:versionNumber/restore',
  projectController.restoreVersion
);
router.post('/projects', validateRequestText, projectController.create);
router.get('/projects/analytics', projectController.analytics);
router.get('/projects', projectController.list);
router.get('/projects/:id', projectController.getOne);
router.put('/projects/:id', projectController.update);
router.delete('/projects/:id', projectController.remove);
router.post('/projects/:id/assistant', aiLimiter, projectController.assistant);

// Existing Client Answer Loop routes
router.post('/projects/:id/answers', validateAnswerBody, projectController.addAnswer);
router.put('/projects/:id/answers/:answerId', validateAnswerBody, projectController.updateAnswer);
router.delete('/projects/:id/answers/:answerId', projectController.deleteAnswer);

// Shared Project Review — collaborators
router.post('/projects/:id/collaborators', collaborationController.addCollaborator);
router.get('/projects/:id/collaborators', collaborationController.listCollaborators);
router.delete('/projects/:id/collaborators/:userId', collaborationController.removeCollaborator);
router.get('/projects/:id/shared', collaborationController.getSharedProject);

// Review comments and suggestions
router.get('/projects/:id/reviews', collaborationController.listReviewComments);
router.post('/projects/:id/reviews', collaborationController.addReviewComment);
router.patch('/projects/:id/reviews/:commentId', collaborationController.updateCommentStatus);

// Client approval link
router.post('/projects/:id/client-review-link', collaborationController.createClientReviewLink);

module.exports = router;
