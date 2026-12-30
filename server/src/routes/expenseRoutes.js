const express = require('express');
const {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getSummary,
  getAiInsight,
  seedDemoData,
} = require('../controllers/expenseController');

const router = express.Router();

// IMPORTANT: Specific routes must be registered BEFORE parameterized /:id routes
router.get('/summary', getSummary);
router.get('/ai-insight', getAiInsight);
router.post('/seed', seedDemoData);

router.route('/').get(getExpenses).post(createExpense);
router.route('/:id').put(updateExpense).delete(deleteExpense);

module.exports = router;
