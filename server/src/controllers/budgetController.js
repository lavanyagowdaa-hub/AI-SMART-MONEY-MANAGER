const Budget = require('../models/Budget');
const { Expense } = require('../models/Expense');
const { getMonthRange } = require('../services/aiInsightService');

const DEFAULT_MONTHLY_BUDGET = 25000;

/**
 * Computes alert level based on percentage of monthly budget consumed.
 */
const getAlertLevel = (percentUsed) => {
  if (percentUsed >= 100) return 'exceeded';
  if (percentUsed >= 80) return 'warning';
  return 'normal';
};

/**
 * Helper to fetch the current budget document (or default fallback value).
 */
const getOrDefaultBudget = async () => {
  const budgetDoc = await Budget.findOne({ key: 'current' });
  return budgetDoc ? budgetDoc.monthlyBudget : DEFAULT_MONTHLY_BUDGET;
};

/**
 * @desc    Get monthly budget + current month spending status
 * @route   GET /api/budget
 */
const getBudget = async (req, res, next) => {
  try {
    const budgetDoc = await Budget.findOne({ key: 'current' });
    const monthlyBudget = budgetDoc ? budgetDoc.monthlyBudget : DEFAULT_MONTHLY_BUDGET;

    const now = new Date();
    const { start, end, daysInMonth } = getMonthRange(now, 0);
    const currentExpenses = await Expense.find({ date: { $gte: start, $lt: end } }).select('amount');
    const totalSpent = Math.round(currentExpenses.reduce((sum, e) => sum + e.amount, 0));
    const remainingBalance = Math.round(monthlyBudget - totalSpent);
    const percentageUsed = monthlyBudget > 0 ? Math.round((totalSpent / monthlyBudget) * 1000) / 10 : 0;
    const daysRemaining = Math.max(1, daysInMonth - now.getDate() + 1);

    res.json({
      success: true,
      data: {
        monthlyBudget,
        isCustom: Boolean(budgetDoc),
        totalSpent,
        remainingBalance,
        percentageUsed,
        alertLevel: getAlertLevel(percentageUsed),
        dailySafeSpend: remainingBalance > 0 ? Math.round(remainingBalance / daysRemaining) : 0,
        daysRemaining,
        updatedAt: budgetDoc ? budgetDoc.updatedAt : null,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create or update monthly budget
 * @route   POST /api/budget
 */
const setBudget = async (req, res, next) => {
  try {
    const rawBudget = req.body.monthlyBudget ?? req.body.amount;
    const monthlyBudget = Number(rawBudget);

    if (rawBudget === undefined || rawBudget === null || Number.isNaN(monthlyBudget) || monthlyBudget < 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid non-negative monthlyBudget number',
      });
    }

    const budgetDoc = await Budget.findOneAndUpdate(
      { key: 'current' },
      { key: 'current', monthlyBudget: Math.round(monthlyBudget) },
      { new: true, upsert: true, runValidators: true }
    );

    const now = new Date();
    const { start, end, daysInMonth } = getMonthRange(now, 0);
    const currentExpenses = await Expense.find({ date: { $gte: start, $lt: end } }).select('amount');
    const totalSpent = Math.round(currentExpenses.reduce((sum, e) => sum + e.amount, 0));
    const remainingBalance = Math.round(budgetDoc.monthlyBudget - totalSpent);
    const percentageUsed =
      budgetDoc.monthlyBudget > 0
        ? Math.round((totalSpent / budgetDoc.monthlyBudget) * 1000) / 10
        : 0;
    const daysRemaining = Math.max(1, daysInMonth - now.getDate() + 1);

    res.status(200).json({
      success: true,
      message: 'Monthly budget updated successfully',
      data: {
        monthlyBudget: budgetDoc.monthlyBudget,
        isCustom: true,
        totalSpent,
        remainingBalance,
        percentageUsed,
        alertLevel: getAlertLevel(percentageUsed),
        dailySafeSpend: remainingBalance > 0 ? Math.round(remainingBalance / daysRemaining) : 0,
        daysRemaining,
        updatedAt: budgetDoc.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBudget,
  setBudget,
  getOrDefaultBudget,
  getAlertLevel,
};
