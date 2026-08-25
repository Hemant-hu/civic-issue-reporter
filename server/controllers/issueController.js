import mongoose from 'mongoose';
import Issue from '../models/Issue.js';

// @desc    Get all issues
// @route   GET /api/issues
// @access  Public
export const getIssues = async (req, res) => {
  try {
    const issues = await Issue.find({}).sort({ reportedAt: -1 });
    return res.json(issues);
  } catch (error) {
    console.error('Error fetching issues:', error);
    return res.status(500).json({ message: 'Server error fetching issues', error: error.message });
  }
};

// @desc    Get single issue by ID
// @route   GET /api/issues/:id
// @access  Public
export const getIssueById = async (req, res) => {
  try {
    const { id } = req.params;
    let issue;

    if (mongoose.Types.ObjectId.isValid(id)) {
      issue = await Issue.findById(id);
    }

    // If not found by ObjectId, fallback to querying custom id field or _id string
    if (!issue) {
      issue = await Issue.findOne({ $or: [{ _id: id }, { id: id }] }).catch(() => null);
    }

    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    return res.json(issue);
  } catch (error) {
    console.error('Error fetching issue by ID:', error);
    return res.status(500).json({ message: 'Server error fetching issue', error: error.message });
  }
};

// @desc    Create a new issue
// @route   POST /api/issues
// @access  Public (or Protected)
export const createIssue = async (req, res) => {
  try {
    const { title, description, category, location, reportedAt, userId, imageUrl, mediaType, status } = req.body;

    if (!title || !description || !location || location.lat === undefined || location.lng === undefined) {
      return res.status(400).json({ message: 'Please provide title, description, and valid location (lat, lng)' });
    }

    const issue = await Issue.create({
      title,
      description,
      category: category || 'Roads',
      location: {
        lat: Number(location.lat),
        lng: Number(location.lng),
      },
      status: status || 'Reported',
      reportedAt: reportedAt ? new Date(reportedAt) : new Date(),
      userId: userId ? String(userId) : '1',
      imageUrl: imageUrl || '',
      mediaType: mediaType || 'image',
    });

    return res.status(201).json(issue);
  } catch (error) {
    console.error('Error creating issue:', error);
    return res.status(500).json({ message: 'Server error creating issue', error: error.message });
  }
};

// @desc    Update issue (e.g. status)
// @route   PATCH /api/issues/:id or PUT /api/issues/:id
// @access  Public (or Admin)
export const updateIssue = async (req, res) => {
  try {
    const { id } = req.params;
    let issue;

    if (mongoose.Types.ObjectId.isValid(id)) {
      issue = await Issue.findById(id);
    }

    if (!issue) {
      issue = await Issue.findOne({ $or: [{ _id: id }, { id: id }] }).catch(() => null);
    }

    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    // Update allowable fields
    if (req.body.status !== undefined) issue.status = req.body.status;
    if (req.body.title !== undefined) issue.title = req.body.title;
    if (req.body.description !== undefined) issue.description = req.body.description;
    if (req.body.category !== undefined) issue.category = req.body.category;
    if (req.body.imageUrl !== undefined) issue.imageUrl = req.body.imageUrl;
    if (req.body.mediaType !== undefined) issue.mediaType = req.body.mediaType;
    if (req.body.location !== undefined) issue.location = req.body.location;

    const updatedIssue = await issue.save();
    return res.json(updatedIssue);
  } catch (error) {
    console.error('Error updating issue:', error);
    return res.status(500).json({ message: 'Server error updating issue', error: error.message });
  }
};

// @desc    Delete an issue
// @route   DELETE /api/issues/:id
// @access  Public (or Admin)
export const deleteIssue = async (req, res) => {
  try {
    const { id } = req.params;
    let issue;

    if (mongoose.Types.ObjectId.isValid(id)) {
      issue = await Issue.findByIdAndDelete(id);
    } else {
      issue = await Issue.findOneAndDelete({ $or: [{ _id: id }, { id: id }] });
    }

    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    return res.json({ message: 'Issue removed successfully', id });
  } catch (error) {
    console.error('Error deleting issue:', error);
    return res.status(500).json({ message: 'Server error deleting issue', error: error.message });
  }
};
