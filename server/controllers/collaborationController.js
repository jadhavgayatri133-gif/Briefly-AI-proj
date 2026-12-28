
'use strict';

const collaborationService = require('../services/collaborationService');

function handleError(res, error) {
  const status = error.statusCode || 500;
  const msg = status === 500 ? 'Something went wrong.' : error.message;

  return res.status(status).json({
    success: false,
    error: msg,
    message: msg
  });
}

exports.addCollaborator = async (req, res) => {
  try {
    const collaborators = await collaborationService.addCollaborator(
      req.params.id,
      req.user.id,
      req.body.email
    );

    return res.status(201).json({
      success: true,
      message: 'Reviewer added successfully.',
      collaborators
    });
  } catch (error) {
    return handleError(res, error);
  }
};

exports.listCollaborators = async (req, res) => {
  try {
    const collaborators = await collaborationService.listCollaborators(
      req.params.id,
      req.user.id
    );

    return res.json({ success: true, collaborators });
  } catch (error) {
    return handleError(res, error);
  }
};

exports.removeCollaborator = async (req, res) => {
  try {
    const collaborators = await collaborationService.removeCollaborator(
      req.params.id,
      req.user.id,
      req.params.userId
    );

    return res.json({
      success: true,
      message: 'Reviewer removed.',
      collaborators
    });
  } catch (error) {
    return handleError(res, error);
  }
};

exports.getSharedProject = async (req, res) => {
  try {
    const project = await collaborationService.getSharedProject(
      req.params.id,
      req.user.id
    );

    return res.json({ success: true, project });
  } catch (error) {
    return handleError(res, error);
  }
};

exports.addReviewComment = async (req, res) => {
  try {
    const comment = await collaborationService.addReviewComment(
      req.params.id,
      req.user,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: 'Review comment added.',
      comment
    });
  } catch (error) {
    return handleError(res, error);
  }
};

exports.listReviewComments = async (req, res) => {
  try {
    const comments = await collaborationService.listReviewComments(
      req.params.id,
      req.user.id
    );

    return res.json({ success: true, comments });
  } catch (error) {
    return handleError(res, error);
  }
};

exports.updateCommentStatus = async (req, res) => {
  try {
    const comment = await collaborationService.updateCommentStatus(
      req.params.id,
      req.user.id,
      req.params.commentId,
      req.body.status
    );

    return res.json({
      success: true,
      message: 'Comment status updated.',
      comment
    });
  } catch (error) {
    return handleError(res, error);
  }
};

exports.createClientReviewLink = async (req, res) => {
  try {
    const result = await collaborationService.createClientReviewLink(
      req.params.id,
      req.user.id,
      req.body.clientEmail
    );

    const baseUrl = String(process.env.CLIENT_URL || 'http://localhost:5000')
      .split(',')[0]
      .replace(/\/+$/, '');

    return res.status(201).json({
      success: true,
      message: 'Client review link created.',
      reviewUrl: `${baseUrl}/?clientReview=${result.token}`
    });
  } catch (error) {
    return handleError(res, error);
  }
};

exports.getPublicClientReview = async (req, res) => {
  try {
    const review = await collaborationService.getPublicClientReview(
      req.params.token
    );

    return res.json({ success: true, review });
  } catch (error) {
    return handleError(res, error);
  }
};

exports.submitClientDecision = async (req, res) => {
  try {
    const result = await collaborationService.submitClientDecision(
      req.params.token,
      req.body.decision,
      req.body.feedback
    );

    return res.json({
      success: true,
      message: 'Your review has been submitted.',
      status: result.status
    });
  } catch (error) {
    return handleError(res, error);
  }
};
