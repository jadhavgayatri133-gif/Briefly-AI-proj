'use strict';

process.env.NODE_ENV = 'test';

const mongoose = require('mongoose');
const Project = require('../models/Project');
const User = require('../models/User');
const ClientAnswer = require('../models/ClientAnswer');
const ProjectVersion = require('../models/ProjectVersion');
const AnalysisHistory = require('../models/AnalysisHistory');
const collaborationService = require('../services/collaborationService');
const projectService = require('../services/projectService');

describe('Shared Project Review & Version History Services', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('collaborationService enforces owner-only addCollaborator and rejects duplicates', async () => {
    const ownerId = new mongoose.Types.ObjectId();
    const reviewerId = new mongoose.Types.ObjectId();
    const projectId = new mongoose.Types.ObjectId();

    const mockProject = {
      _id: projectId,
      userId: ownerId,
      collaborators: [],
      save: jest.fn().mockResolvedValue(true)
    };

    jest.spyOn(Project, 'findById').mockResolvedValue(mockProject);
    jest.spyOn(User, 'findOne').mockResolvedValue({ _id: reviewerId, email: 'reviewer@example.com' });

    // Non-owner blocked
    await expect(
      collaborationService.addCollaborator(projectId, reviewerId, 'reviewer@example.com')
    ).rejects.toMatchObject({ statusCode: 403 });

    // Owner succeeds
    const list = await collaborationService.addCollaborator(projectId, ownerId, 'reviewer@example.com');
    expect(list).toHaveLength(1);
    expect(list[0].email).toBe('reviewer@example.com');
    expect(mockProject.save).toHaveBeenCalledTimes(1);

    // Duplicate reviewer rejected with 409
    await expect(
      collaborationService.addCollaborator(projectId, ownerId, 'reviewer@example.com')
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  test('collaborationService allows reviewer comments but restricts accept/reject to owner', async () => {
    const ownerId = new mongoose.Types.ObjectId();
    const reviewerId = new mongoose.Types.ObjectId();
    const outsiderId = new mongoose.Types.ObjectId();
    const projectId = new mongoose.Types.ObjectId();
    const commentId = new mongoose.Types.ObjectId();

    const commentDoc = {
      _id: commentId,
      userId: reviewerId,
      authorName: 'Reviewer',
      comment: 'Clarify payment gateway.',
      type: 'suggestion',
      status: 'open'
    };

    const reviewComments = [commentDoc];
    reviewComments.id = (id) => reviewComments.find((c) => String(c._id) === String(id)) || null;

    const mockProject = {
      _id: projectId,
      userId: ownerId,
      collaborators: [{ userId: reviewerId, email: 'rev@example.com', role: 'reviewer' }],
      reviewComments,
      save: jest.fn().mockResolvedValue(true)
    };

    jest.spyOn(Project, 'findById').mockResolvedValue(mockProject);

    // Outsider cannot comment
    await expect(
      collaborationService.addReviewComment(projectId, { id: outsiderId, email: 'out@example.com' }, { comment: 'Hi' })
    ).rejects.toMatchObject({ statusCode: 403 });

    // Reviewer cannot accept/reject
    await expect(
      collaborationService.updateCommentStatus(projectId, reviewerId, commentId, 'accepted')
    ).rejects.toMatchObject({ statusCode: 403 });

    // Owner can accept
    const updated = await collaborationService.updateCommentStatus(projectId, ownerId, commentId, 'accepted');
    expect(updated.status).toBe('accepted');
  });

  test('collaborationService validates client decision feedback and rejects invalid tokens', async () => {
    await expect(
      collaborationService.getPublicClientReview('not-a-valid-hex-token')
    ).rejects.toMatchObject({ statusCode: 404 });

    const validHexToken = 'a'.repeat(64);
    await expect(
      collaborationService.submitClientDecision(validHexToken, 'changes_requested', '   ')
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  test('projectService skips duplicate versions when snapshot has not changed', async () => {
    const ownerId = new mongoose.Types.ObjectId();
    const projectId = new mongoose.Types.ObjectId();

    const baseSnapshot = {
      projectTitle: 'Demo Site',
      projectOverview: 'Overview text',
      confirmedRequirements: [{ topic: 'Project Type', extractedInfo: 'Website', classification: 'Confirmed', sourceQuote: 'website', sourceType: 'Original Request' }],
      unclearRequirements: [],
      missingRequirements: [],
      excludedRequirements: [],
      deliverables: ['Website'],
      brief: { projectTitle: 'Demo Site', overview: 'Overview text' },
      questions: [],
      contradictions: [],
      vagueTerms: [],
      clientAnswers: []
    };

    const mockProject = {
      _id: projectId,
      userId: ownerId,
      ...baseSnapshot,
      originalRequest: 'Build a website.',
      readinessStatus: { status: 'Needs Clarification', score: 50 },
      analysisVersion: 1,
      save: jest.fn().mockResolvedValue(true)
    };

    jest.spyOn(Project, 'findById').mockResolvedValue(mockProject);
    jest.spyOn(ClientAnswer, 'find').mockReturnValue({
      sort: () => Object.assign([], { lean: () => Promise.resolve([]) })
    });
    jest.spyOn(AnalysisHistory, 'create').mockResolvedValue({});
    jest.spyOn(ProjectVersion, 'findOne').mockReturnValue({
      sort: jest.fn().mockResolvedValue({ versionNumber: 1, snapshot: baseSnapshot })
    });
    const createVersionSpy = jest.spyOn(ProjectVersion, 'create').mockResolvedValue({ versionNumber: 2 });

    await projectService.updateProject(ownerId, projectId, {
      brief: { projectTitle: 'Demo Site', overview: 'Overview text' }
    });

    // Identical brief edit should NOT create a duplicate version
    expect(createVersionSpy).not.toHaveBeenCalled();
  });

  test('projectService compareProjectVersions detects added, removed, modified, and brief changes', async () => {
    const ownerId = new mongoose.Types.ObjectId();
    const projectId = new mongoose.Types.ObjectId();

    jest.spyOn(Project, 'findById').mockResolvedValue({
      _id: projectId,
      userId: ownerId,
      collaborators: []
    });

    const v1 = {
      versionNumber: 1,
      snapshot: {
        confirmedRequirements: [{ id: 'r1', topic: 'Features', extractedInfo: 'Contact form' }],
        unclearRequirements: [{ id: 'r2', topic: 'Budget', extractedInfo: 'Low budget' }],
        missingRequirements: [],
        excludedRequirements: [],
        brief: { overview: 'Old overview' }
      }
    };
    const v2 = {
      versionNumber: 2,
      snapshot: {
        confirmedRequirements: [
          { id: 'r1', topic: 'Features', extractedInfo: 'Contact form + validation' },
          { id: 'r3', topic: 'Budget', extractedInfo: 'Rs 20,000' }
        ],
        unclearRequirements: [],
        missingRequirements: [],
        excludedRequirements: [],
        brief: { overview: 'Updated overview' }
      }
    };

    jest.spyOn(ProjectVersion, 'find').mockResolvedValue([v1, v2]);

    const diff = await projectService.compareProjectVersions(ownerId, projectId, 1, 2);
    expect(diff.fromVersion).toBe(1);
    expect(diff.toVersion).toBe(2);
    expect(diff.requirements.added.map((r) => r.id)).toEqual(['r3']);
    expect(diff.requirements.removed.map((r) => r.id)).toEqual(['r2']);
    expect(diff.requirements.modified.map((r) => r.id)).toEqual(['r1']);
    expect(diff.briefChanges).toEqual([{ field: 'overview', before: 'Old overview', after: 'Updated overview' }]);
  });
});
