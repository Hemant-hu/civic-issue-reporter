import express from 'express';
import {
  getIssues,
  getIssueById,
  createIssue,
  updateIssue,
  deleteIssue,
} from '../controllers/issueController.js';

const router = express.Router();

router.route('/')
  .get(getIssues)
  .post(createIssue);

router.route('/:id')
  .get(getIssueById)
  .patch(updateIssue)
  .put(updateIssue)
  .delete(deleteIssue);

export default router;
