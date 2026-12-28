'use strict';

const mongoose = require('mongoose');
const Project = require('../models/Project');
const ClientAnswer = require('../models/ClientAnswer');
const AnalysisHistory = require('../models/AnalysisHistory');
const ProjectVersion = require('../models/ProjectVersion');
const { performAnalysis } = require('./analysisService');
const { assessReadiness } = require('../engine/readinessChecker');

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function assertValidObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createHttpError(400, `Invalid ${label} format.`);
  }
}
function normalizeSnapshotForComparison(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') return '';
  const stripVolatile = (items) =>
    (Array.isArray(items) ? items : []).map((item) => ({
      topic: item.topic || '',
      extractedInfo: item.extractedInfo || '',
      classification: item.classification || '',
      sourceQuote: item.sourceQuote || '',
      sourceType: item.sourceType || ''
    }));

  const normalizedAnswers = (Array.isArray(snapshot.clientAnswers) ? snapshot.clientAnswers : []).map((a) => ({
    questionId: String(a.questionId || ''),
    answerText: String(a.answerText || '')
  }));

  const normalizedQuestions = (Array.isArray(snapshot.questions) ? snapshot.questions : []).map((q) => ({
    id: String(q.id || ''),
    topic: q.topic || '',
    question: q.question || '',
    priority: q.priority || '',
    answered: Boolean(q.answered),
    latestAnswerText: q.latestAnswerText || ''
  }));

  return JSON.stringify({
    projectTitle: snapshot.projectTitle || '',
    projectOverview: snapshot.projectOverview || '',
    confirmedRequirements: stripVolatile(snapshot.confirmedRequirements),
    unclearRequirements: stripVolatile(snapshot.unclearRequirements),
    missingRequirements: stripVolatile(snapshot.missingRequirements),
    excludedRequirements: stripVolatile(snapshot.excludedRequirements),
    deliverables: snapshot.deliverables || [],
    brief: snapshot.brief || {},
    questions: normalizedQuestions,
    contradictions: (snapshot.contradictions || []).map((c) => `${c.topic}|${c.message}`),
    vagueTerms: (snapshot.vagueTerms || []).map((v) => `${v.term}|${v.sourceQuote}`),
    clientAnswers: normalizedAnswers
  });
}

async function createProjectVersion(project, reason) {
  const latestVersion = await ProjectVersion.findOne({
    projectId: project._id
  }).sort({ versionNumber: -1 });

  // Save the answer records along with the brief snapshot.
  const clientAnswers = await ClientAnswer.find({
    projectId: project._id
  })
    .sort({ createdAt: 1 })
    .lean();

  const snapshot = {
    projectTitle: project.projectTitle,
    projectOverview: project.projectOverview,
    originalRequest: project.originalRequest,
    confirmedRequirements: project.confirmedRequirements,
    unclearRequirements: project.unclearRequirements,
    missingRequirements: project.missingRequirements,
    excludedRequirements: project.excludedRequirements,
    deliverables: project.deliverables,
    brief: project.brief?.toObject
      ? project.brief.toObject()
      : project.brief,
    questions: project.questions,
    readinessStatus: project.readinessStatus,
    contradictions: project.contradictions,
    vagueTerms: project.vagueTerms,
    analysisVersion: project.analysisVersion,
    clientAnswers
  };

  if (
    latestVersion &&
    normalizeSnapshotForComparison(latestVersion.snapshot) === normalizeSnapshotForComparison(snapshot)
  ) {
    return latestVersion;
  }

  const versionNumber = latestVersion
    ? latestVersion.versionNumber + 1
    : 1;

  return ProjectVersion.create({
    projectId: project._id,
    userId: project.userId,
    versionNumber,
    reason,
    snapshot
  });
}

 
async function recordHistory(project, trigger) {
  const r = project.readinessStatus || {};
  await AnalysisHistory.create({
    projectId: project._id,
    analysisVersion: project.analysisVersion || 1,
    trigger,
    analysisResults: {
      confirmedCount: r.confirmedCount || 0,
      unclearCount: r.unclearCount || 0,
      missingCount: r.missingCount || 0,
      excludedCount: r.excludedCount || 0,
      contradictionCount: r.contradictionCount || 0,
      readinessStatus: r.status || 'Not Ready',
      readinessScore: r.score || 0
    }
  });
}

async function createProject(userId, payload) {
  const {
    projectTitle,
    originalRequest,
    brief,
    questions,
    consentAccepted = false
  } = payload;

  if (!consentAccepted) {
    throw createHttpError(
      400,
      'Please confirm consent before saving a client project request.'
    );
  }

  const analysis = performAnalysis(originalRequest, {
    existingQuestions: Array.isArray(questions) ? questions : [],
    existingBrief: brief || null
  });

  const finalTitle = (projectTitle && projectTitle.trim()) || analysis.projectTitle || 'Untitled Project Brief';
  const mergedBrief = {
    ...analysis.brief,
    ...(brief || {}),
    projectTitle: finalTitle
  };

  const project = await Project.create({
    userId,
    projectTitle: finalTitle,
    originalRequest: originalRequest.trim(),
    projectOverview: mergedBrief.overview || analysis.projectOverview,
    confirmedRequirements: analysis.confirmedRequirements,
    unclearRequirements: analysis.unclearRequirements,
    missingRequirements: analysis.missingRequirements,
    excludedRequirements: analysis.excludedRequirements,
    deliverables: analysis.deliverables,
    brief: mergedBrief,
    questions: Array.isArray(questions) && questions.length > 0 ? questions : analysis.questions,
    readinessStatus: analysis.readinessStatus,
    contradictions: analysis.contradictions,
    vagueTerms: analysis.vagueTerms,
    consentAccepted: true,
    analysisVersion: 1
  });

  await recordHistory(project, 'Initial Save');
  await createProjectVersion(project, 'Initial Save');
  

  return { project, answers: [] };
}

async function listProjects(userId) {
  const projects = await Project.find({
    $or: [{ userId }, { 'collaborators.userId': userId }]
  })
    .sort({ updatedAt: -1 })
    .select(
      'userId projectTitle projectOverview readinessStatus confirmedRequirements unclearRequirements missingRequirements excludedRequirements contradictions analysisVersion createdAt updatedAt'
    )
    .lean();

  const stats = {
    totalProjects: projects.length,
    readyCount: 0,
    needsClarificationCount: 0,
    notReadyCount: 0,
    totalContradictions: 0
  };

  const summaries = projects.map((p) => {
    const status = p.readinessStatus?.status || 'Not Ready';
    if (status === 'Ready to Start') stats.readyCount += 1;
    else if (status === 'Needs Clarification') stats.needsClarificationCount += 1;
    else stats.notReadyCount += 1;
    stats.totalContradictions += p.readinessStatus?.contradictionCount || 0;

    const ownerMatch = String(p.userId) === String(userId);
    return {
      _id: p._id,
      projectTitle: p.projectTitle,
      projectOverview: p.projectOverview,
      readinessStatus: p.readinessStatus,
      analysisVersion: p.analysisVersion,
      isOwner: ownerMatch,
      accessRole: ownerMatch ? 'owner' : 'reviewer',
      createdAt: p.createdAt,
      updatedAt: p.updatedAt
    };
  });

  return { projects: summaries, stats };
}

function hasProjectAccess(project, userId) {
  if (String(project.userId) === String(userId)) return true;
  return Array.isArray(project.collaborators) &&
    project.collaborators.some((c) => String(c.userId) === String(userId));
}

async function getProjectById(userId, projectId) {
  assertValidObjectId(projectId, 'project ID');

  const project = await Project.findById(projectId);
  if (!project) {
    throw createHttpError(404, 'Project not found.');
  }

  if (!hasProjectAccess(project, userId)) {
    throw createHttpError(403, 'You do not have permission to access this project.');
  }

  const answers = await ClientAnswer.find({ projectId: project._id }).sort({ createdAt: 1 });
  const history = await AnalysisHistory.find({ projectId: project._id })
    .sort({ analysisVersion: -1 })
    .limit(10);

  return {
    project,
    answers,
    history,
    accessRole: String(project.userId) === String(userId) ? 'owner' : 'reviewer'
  };
}

async function updateProject(userId, projectId, payload) {
  assertValidObjectId(projectId, 'project ID');

  const project = await Project.findById(projectId);
  if (!project) {
    throw createHttpError(404, 'Project not found.');
  }
  if (String(project.userId) !== String(userId)) {
    throw createHttpError(403, 'You do not have permission to update this project.');
  }

  let trigger = 'Manual Brief Edit';

  if (typeof payload.projectTitle === 'string' && payload.projectTitle.trim().length >= 2) {
    project.projectTitle = payload.projectTitle.trim();
  }

  if (payload.brief && typeof payload.brief === 'object') {
    const allowedFields = [
      'projectTitle',
      'overview',
      'objectives',
      'scope',
      'deliverables',
      'features',
      'constraints',
      'timeline',
      'responsibilities',
      'completionCriteria'
    ];
    const currentManual = new Set(project.brief?.manuallyEditedFields || []);

    for (const field of allowedFields) {
      if (typeof payload.brief[field] === 'string') {
        project.brief[field] = payload.brief[field];
        currentManual.add(field);
      }
    }
    project.brief.manuallyEditedFields = Array.from(currentManual);

    if (typeof payload.brief.projectTitle === 'string' && payload.brief.projectTitle.trim().length >= 2) {
      project.projectTitle = payload.brief.projectTitle.trim();
    }
    if (typeof payload.brief.overview === 'string') {
      project.projectOverview = payload.brief.overview;
    }
  }

  if (Array.isArray(payload.questions)) {
    project.questions = payload.questions;
  }

  if (payload.reanalyze === true) {
    const answers = await ClientAnswer.find({ projectId: project._id }).sort({ createdAt: 1 });
    const analysis = performAnalysis(project.originalRequest, {
      clientAnswers: answers,
      existingQuestions: project.questions,
      existingBrief: project.brief
    });

    project.confirmedRequirements = analysis.confirmedRequirements;
    project.unclearRequirements = analysis.unclearRequirements;
    project.missingRequirements = analysis.missingRequirements;
    project.excludedRequirements = analysis.excludedRequirements;
    project.deliverables = analysis.deliverables;
    project.brief = analysis.brief;
    project.questions = analysis.questions;
    project.contradictions = analysis.contradictions;
    project.vagueTerms = analysis.vagueTerms;
    project.readinessStatus = analysis.readinessStatus;
    trigger = 'Re-Analysis';
  } else {
    project.readinessStatus = assessReadiness({
      confirmedRequirements: project.confirmedRequirements,
      unclearRequirements: project.unclearRequirements,
      missingRequirements: project.missingRequirements,
      excludedRequirements: project.excludedRequirements,
      contradictions: project.contradictions
    });
  }

  project.analysisVersion = (project.analysisVersion || 1) + 1;
  await project.save();
  await recordHistory(project, trigger);
await createProjectVersion(project, trigger);
  const answers = await ClientAnswer.find({ projectId: project._id }).sort({ createdAt: 1 });
  return { project, answers };
}

function compareRequirementLists(oldSnapshot, newSnapshot) {
  const categories = [
    'confirmedRequirements',
    'unclearRequirements',
    'missingRequirements',
    'excludedRequirements'
  ];

  const oldItems = new Map();
  const newItems = new Map();

  for (const category of categories) {
    for (const item of oldSnapshot[category] || []) {
      oldItems.set(String(item.id), { ...item, category });
    }

    for (const item of newSnapshot[category] || []) {
      newItems.set(String(item.id), { ...item, category });
    }
  }

  const added = [];
  const removed = [];
  const modified = [];

  for (const [id, newItem] of newItems) {
    const oldItem = oldItems.get(id);

    if (!oldItem) {
      added.push(newItem);
      continue;
    }

    if (JSON.stringify(oldItem) !== JSON.stringify(newItem)) {
      modified.push({
        id,
        before: oldItem,
        after: newItem
      });
    }
  }

  for (const [id, oldItem] of oldItems) {
    if (!newItems.has(id)) {
      removed.push(oldItem);
    }
  }

  return { added, removed, modified };
}

async function getProjectVersions(userId, projectId) {
  assertValidObjectId(projectId, 'project ID');

  const project = await Project.findById(projectId);

  if (!project) {
    throw createHttpError(404, 'Project not found.');
  }

  if (!hasProjectAccess(project, userId)) {
    throw createHttpError(403, 'You do not have permission to view this project.');
  }

  const versions = await ProjectVersion.find({
    projectId: project._id
  })
    .sort({ versionNumber: -1 })
    .select('-snapshot');

  return versions;
}

async function compareProjectVersions(userId, projectId, fromVersion, toVersion) {
  assertValidObjectId(projectId, 'project ID');

  const project = await Project.findById(projectId);

  if (!project) {
    throw createHttpError(404, 'Project not found.');
  }

  if (!hasProjectAccess(project, userId)) {
    throw createHttpError(403, 'You do not have permission to view this project.');
  }

  const fromNumber = Number(fromVersion);
  const toNumber = Number(toVersion);

  if (
    !Number.isInteger(fromNumber) || fromNumber < 1 ||
    !Number.isInteger(toNumber) || toNumber < 1 ||
    fromNumber === toNumber
  ) {
    throw createHttpError(400, 'Please provide two different valid version numbers.');
  }

  const versions = await ProjectVersion.find({
    projectId: project._id,
    versionNumber: { $in: [fromNumber, toNumber] }
  });

  const oldVersion = versions.find(v => v.versionNumber === fromNumber);
  const newVersion = versions.find(v => v.versionNumber === toNumber);

  if (!oldVersion || !newVersion) {
    throw createHttpError(404, 'One or both project versions were not found.');
  }

  const requirementChanges = compareRequirementLists(
    oldVersion.snapshot,
    newVersion.snapshot
  );

  const briefFields = [
    'projectTitle',
    'overview',
    'objectives',
    'scope',
    'deliverables',
    'features',
    'constraints',
    'timeline',
    'responsibilities',
    'completionCriteria'
  ];

  const briefChanges = [];

  for (const field of briefFields) {
    const before = oldVersion.snapshot.brief?.[field] || '';
    const after = newVersion.snapshot.brief?.[field] || '';

    if (before !== after) {
      briefChanges.push({ field, before, after });
    }
  }

  return {
    fromVersion: fromNumber,
    toVersion: toNumber,
    requirements: requirementChanges,
    briefChanges
  };
}

async function restoreProjectVersion(userId, projectId, versionNumber) {
  assertValidObjectId(projectId, 'project ID');

  const project = await Project.findById(projectId);

  if (!project) {
    throw createHttpError(404, 'Project not found.');
  }

  if (String(project.userId) !== String(userId)) {
    throw createHttpError(403, 'You do not have permission to update this project.');
  }

  const number = Number(versionNumber);

  if (!Number.isInteger(number) || number < 1) {
    throw createHttpError(400, 'Invalid version number.');
  }

  const version = await ProjectVersion.findOne({
    projectId: project._id,
    userId,
    versionNumber: number
  });

  if (!version) {
    throw createHttpError(404, 'Project version not found.');
  }

  const snapshot = version.snapshot;

  project.projectTitle = snapshot.projectTitle;
  project.projectOverview = snapshot.projectOverview;
  project.confirmedRequirements = snapshot.confirmedRequirements || [];
  project.unclearRequirements = snapshot.unclearRequirements || [];
  project.missingRequirements = snapshot.missingRequirements || [];
  project.excludedRequirements = snapshot.excludedRequirements || [];
  project.deliverables = snapshot.deliverables || [];
  project.brief = snapshot.brief || {};
  project.questions = snapshot.questions || [];
  project.readinessStatus = snapshot.readinessStatus || {};
  project.contradictions = snapshot.contradictions || [];
  project.vagueTerms = snapshot.vagueTerms || [];

  // Original client request is intentionally never overwritten.
  project.analysisVersion = (project.analysisVersion || 1) + 1;

  await project.save();

// Restore answer records only when this snapshot contains them.
// Older snapshots created before answer tracking are left untouched.
if (Array.isArray(snapshot.clientAnswers)) {
  await ClientAnswer.deleteMany({
    projectId: project._id
  });

  if (snapshot.clientAnswers.length > 0) {
    await ClientAnswer.insertMany(
      snapshot.clientAnswers.map((answer) => ({
        ...answer,
        _id: answer._id
      }))
    );
  }
}

await recordHistory(project, `Version Restored`);
await createProjectVersion(project, `Restored from v${number}`);

const answers = await ClientAnswer.find({
  projectId: project._id
}).sort({ createdAt: 1 });

return { project, answers };

}

async function deleteProject(userId, projectId) {
  assertValidObjectId(projectId, 'project ID');

  const project = await Project.findById(projectId);
  if (!project) {
    throw createHttpError(404, 'Project not found.');
  }
  if (String(project.userId) !== String(userId)) {
    throw createHttpError(403, 'You do not have permission to delete this project.');
  }

  await ClientAnswer.deleteMany({ projectId: project._id });
await AnalysisHistory.deleteMany({ projectId: project._id });
await ProjectVersion.deleteMany({ projectId: project._id });
await Project.deleteOne({ _id: project._id });

  return { deleted: true, projectId };
}

/**
 * Recalculate project requirements, readiness, contradictions, and brief
 * using the immutable originalRequest + all saved ClientAnswers.
 * Preserves manually edited brief fields.
 */
async function recalculateProjectWithAnswers(project, trigger) {
  const answers = await ClientAnswer.find({ projectId: project._id }).sort({ createdAt: 1 });

  const analysis = performAnalysis(project.originalRequest, {
    clientAnswers: answers,
    existingQuestions: project.questions,
    existingBrief: project.brief
  });

  // Update question answered flags explicitly
  const answerMap = new Map();
  for (const a of answers) {
    answerMap.set(String(a.questionId), a);
  }
  const updatedQuestions = analysis.questions.map((q) => {
    const ans = answerMap.get(String(q.id));
    return {
      ...q,
      answered: Boolean(ans),
      latestAnswerId: ans ? String(ans._id) : null,
      latestAnswerText: ans ? ans.answerText : ''
    };
  });

  project.confirmedRequirements = analysis.confirmedRequirements;
  project.unclearRequirements = analysis.unclearRequirements;
  project.missingRequirements = analysis.missingRequirements;
  project.excludedRequirements = analysis.excludedRequirements;
  project.deliverables = analysis.deliverables;
  project.brief = analysis.brief;
  project.projectOverview = analysis.brief.overview;
  project.questions = updatedQuestions;
  project.contradictions = analysis.contradictions;
  project.vagueTerms = analysis.vagueTerms;
  project.readinessStatus = analysis.readinessStatus;
  project.analysisVersion = (project.analysisVersion || 1) + 1;

  await project.save();
  await recordHistory(project, trigger);
await createProjectVersion(project, trigger);
  return { project, answers };
}

async function addClientAnswer(userId, projectId, { questionId, answerText }) {
  assertValidObjectId(projectId, 'project ID');

  const project = await Project.findById(projectId);
  if (!project) throw createHttpError(404, 'Project not found.');
  if (String(project.userId) !== String(userId)) {
    throw createHttpError(403, 'You do not have permission to modify this project.');
  }

  // Upsert: if an answer already exists for this questionId, update it cleanly
  let answer = await ClientAnswer.findOne({ projectId: project._id, questionId });
  let trigger = 'Client Answer Added';

  if (answer) {
    answer.answerText = answerText.trim();
    await answer.save();
    trigger = 'Client Answer Updated';
  } else {
    answer = await ClientAnswer.create({
      projectId: project._id,
      userId,
      questionId: String(questionId),
      answerText: answerText.trim(),
      sourceType: 'Client Answer'
    });
  }

  const updated = await recalculateProjectWithAnswers(project, trigger);
  return { answer, ...updated };
}

async function updateClientAnswer(userId, projectId, answerId, { answerText }) {
  assertValidObjectId(projectId, 'project ID');
  assertValidObjectId(answerId, 'answer ID');

  const project = await Project.findById(projectId);
  if (!project) throw createHttpError(404, 'Project not found.');
  if (String(project.userId) !== String(userId)) {
    throw createHttpError(403, 'You do not have permission to modify this project.');
  }

  const answer = await ClientAnswer.findOne({ _id: answerId, projectId: project._id });
  if (!answer) {
    throw createHttpError(404, 'Client answer not found.');
  }

  answer.answerText = answerText.trim();
  await answer.save();

  const updated = await recalculateProjectWithAnswers(project, 'Client Answer Updated');
  return { answer, ...updated };
}

async function deleteClientAnswer(userId, projectId, answerId) {
  assertValidObjectId(projectId, 'project ID');
  assertValidObjectId(answerId, 'answer ID');

  const project = await Project.findById(projectId);
  if (!project) throw createHttpError(404, 'Project not found.');
  if (String(project.userId) !== String(userId)) {
    throw createHttpError(403, 'You do not have permission to modify this project.');
  }

  const answer = await ClientAnswer.findOne({ _id: answerId, projectId: project._id });
  if (!answer) {
    throw createHttpError(404, 'Client answer not found.');
  }

  await ClientAnswer.deleteOne({ _id: answer._id });
  const updated = await recalculateProjectWithAnswers(project, 'Client Answer Deleted');
  return { deleted: true, answerId, ...updated };
}

async function getProjectAnalytics(userId) {
  const projects = await Project.find({ userId })
    .select(
      '_id projectTitle readinessStatus confirmedRequirements unclearRequirements missingRequirements excludedRequirements createdAt updatedAt'
    )
    .lean();

  const projectIds = projects.map((project) => project._id);

  const history = projectIds.length
    ? await AnalysisHistory.find({ projectId: { $in: projectIds } })
        .sort({ createdAt: 1 })
        .select('projectId analysisVersion trigger analysisResults createdAt')
        .lean()
    : [];

  const analytics = {
    totalProjects: projects.length,
    readyCount: 0,
    needsClarificationCount: 0,
    notReadyCount: 0,
    totalConfirmed: 0,
    totalUnclear: 0,
    totalMissing: 0,
    totalExcluded: 0,
    totalContradictions: 0,
    averageReadiness: 0,
    readinessTrend: [],
    recentActivity: []
  };

  let readinessTotal = 0;

  for (const project of projects) {
    const readiness = project.readinessStatus || {};

    if (readiness.status === 'Ready to Start') {
      analytics.readyCount += 1;
    } else if (readiness.status === 'Needs Clarification') {
      analytics.needsClarificationCount += 1;
    } else {
      analytics.notReadyCount += 1;
    }

    analytics.totalConfirmed += readiness.confirmedCount || 0;
    analytics.totalUnclear += readiness.unclearCount || 0;
    analytics.totalMissing += readiness.missingCount || 0;
    analytics.totalExcluded += readiness.excludedCount || 0;
    analytics.totalContradictions += readiness.contradictionCount || 0;

    readinessTotal += readiness.score || 0;
  }

  if (projects.length) {
    analytics.averageReadiness = Math.round(
      readinessTotal / projects.length
    );
  }

  analytics.readinessTrend = history.slice(-12).map((item) => ({
    projectId: String(item.projectId),
    version: item.analysisVersion,
    score: item.analysisResults?.readinessScore || 0,
    status: item.analysisResults?.readinessStatus || 'Not Ready',
    date: item.createdAt
  }));

  analytics.recentActivity = history.slice(-8).reverse().map((item) => ({
    projectId: String(item.projectId),
    version: item.analysisVersion,
    trigger: item.trigger,
    date: item.createdAt
  }));

  return analytics;
}

module.exports = {
  createProject,
  listProjects,
  getProjectAnalytics,
  getProjectById,
  updateProject,
  deleteProject,
  addClientAnswer,
  updateClientAnswer,
  deleteClientAnswer,
  recalculateProjectWithAnswers,
  getProjectVersions,
  compareProjectVersions,
  restoreProjectVersion
};

