const { Expense, CATEGORIES, PAYMENT_METHODS } = require('../models/Expense');
const { getOrDefaultBudget, getAlertLevel } = require('./budgetController');
const {
  generateAiInsights,
  getMonthRange,
  aggregateByCategory,
} = require('../services/aiInsightService');

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * @desc    Get all expenses with optional search, category filter, and sorting
 * @route   GET /api/expenses
 */
const getExpenses = async (req, res, next) => {
  try {
    const { search, category, paymentMethod, sortBy = 'date', order = 'desc' } = req.query;

    const filter = {};
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { title: { $regex: escaped, $options: 'i' } },
        { note: { $regex: escaped, $options: 'i' } },
      ];
    }
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (paymentMethod && paymentMethod !== 'All') {
      filter.paymentMethod = paymentMethod;
    }

    const allowedSortFields = { date: 'date', amount: 'amount', title: 'title', createdAt: 'createdAt' };
    const sortField = allowedSortFields[sortBy] || 'date';
    const sortDirection = order === 'asc' ? 1 : -1;

    const expenses = await Expense.find(filter).sort({ [sortField]: sortDirection, createdAt: -1 });

    res.json({
      success: true,
      count: expenses.length,
      data: expenses,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a new expense
 * @route   POST /api/expenses
 */
const createExpense = async (req, res, next) => {
  try {
    const { title, amount, category, date, paymentMethod, note } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }

    const numericAmount = Number(amount);
    if (amount === undefined || amount === null || Number.isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be a positive number' });
    }

    const expense = await Expense.create({
      title: String(title).trim(),
      amount: numericAmount,
      category: CATEGORIES.includes(category) ? category : 'Others',
      date: date ? new Date(date) : new Date(),
      paymentMethod: PAYMENT_METHODS.includes(paymentMethod) ? paymentMethod : 'UPI',
      note: note ? String(note).trim() : '',
    });

    res.status(201).json({
      success: true,
      message: 'Expense added successfully',
      data: expense,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing expense by ID
 * @route   PUT /api/expenses/:id
 */
const updateExpense = async (req, res, next) => {
  try {
    const { title, amount, category, date, paymentMethod, note } = req.body;

    const updates = {};
    if (title !== undefined) {
      if (!String(title).trim()) {
        return res.status(400).json({ success: false, message: 'Title cannot be empty' });
      }
      updates.title = String(title).trim();
    }
    if (amount !== undefined) {
      const numericAmount = Number(amount);
      if (Number.isNaN(numericAmount) || numericAmount <= 0) {
        return res.status(400).json({ success: false, message: 'Amount must be a positive number' });
      }
      updates.amount = numericAmount;
    }
    if (category !== undefined) updates.category = category;
    if (date !== undefined) updates.date = new Date(date);
    if (paymentMethod !== undefined) updates.paymentMethod = paymentMethod;
    if (note !== undefined) updates.note = String(note).trim();

    const updated = await Expense.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    res.json({
      success: true,
      message: 'Expense updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an expense by ID
 * @route   DELETE /api/expenses/:id
 */
const deleteExpense = async (req, res, next) => {
  try {
    const deleted = await Expense.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    res.json({
      success: true,
      message: 'Expense deleted successfully',
      data: { id: deleted._id },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get dashboard summary: totalSpent, categoryWise, last 6 months totals, recent 5
 * @route   GET /api/expenses/summary
 */
const getSummary = async (req, res, next) => {
  try {
    const now = new Date();
    const currentRange = getMonthRange(now, 0);
    const lastRange = getMonthRange(now, -1);
    const sixMonthStart = getMonthRange(now, -5).start;

    const [monthlyBudget, sixMonthExpenses, recentTransactions, allTimeCount] = await Promise.all([
      getOrDefaultBudget(),
      Expense.find({ date: { $gte: sixMonthStart, $lt: currentRange.end } }).sort({ date: -1 }),
      Expense.find().sort({ date: -1, createdAt: -1 }).limit(5),
      Expense.countDocuments(),
    ]);

    const currentMonthExpenses = sixMonthExpenses.filter(
      (e) => e.date >= currentRange.start && e.date < currentRange.end
    );
    const lastMonthExpenses = sixMonthExpenses.filter(
      (e) => e.date >= lastRange.start && e.date < lastRange.end
    );

    const totalSpent = Math.round(currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0));
    const lastMonthSpent = Math.round(lastMonthExpenses.reduce((sum, e) => sum + e.amount, 0));
    const monthOverMonthChange =
      lastMonthSpent > 0 ? Math.round(((totalSpent - lastMonthSpent) / lastMonthSpent) * 100) : 0;

    // Category-wise totals for current month
    const categoryMap = aggregateByCategory(currentMonthExpenses);
    const categoryWise = CATEGORIES.map((category) => {
      const amount = Math.round(categoryMap[category].amount);
      return {
        category,
        total: amount,
        count: categoryMap[category].count,
        percentage: totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0,
      };
    });

    // Payment method totals for current month
    const paymentCounts = { UPI: 0, Card: 0, Cash: 0 };
    currentMonthExpenses.forEach((e) => {
      if (paymentCounts[e.paymentMethod] !== undefined) {
        paymentCounts[e.paymentMethod] += e.amount;
      }
    });
    const paymentMethodWise = Object.entries(paymentCounts).map(([method, amount]) => ({
      method,
      total: Math.round(amount),
    }));

    // Last 6 months monthly comparison
    const monthlyTotals = [];
    for (let offset = -5; offset <= 0; offset += 1) {
      const range = getMonthRange(now, offset);
      const monthDocs = sixMonthExpenses.filter(
        (e) => e.date >= range.start && e.date < range.end
      );
      const total = Math.round(monthDocs.reduce((sum, e) => sum + e.amount, 0));
      const monthLabel = MONTH_NAMES[range.start.getMonth()];
      const yearShort = String(range.start.getFullYear()).slice(-2);
      monthlyTotals.push({
        month: `${monthLabel} '${yearShort}`,
        shortMonth: monthLabel,
        total,
        count: monthDocs.length,
        isCurrent: offset === 0,
      });
    }

    const remainingBalance = Math.round(monthlyBudget - totalSpent);
    const budgetUsedPercent =
      monthlyBudget > 0 ? Math.round((totalSpent / monthlyBudget) * 1000) / 10 : 0;

    res.json({
      success: true,
      data: {
        totalSpent,
        lastMonthSpent,
        monthOverMonthChange,
        totalTransactions: currentMonthExpenses.length,
        allTimeTransactions: allTimeCount,
        averageTransaction:
          currentMonthExpenses.length > 0
            ? Math.round(totalSpent / currentMonthExpenses.length)
            : 0,
        monthlyBudget,
        remainingBalance,
        budgetUsedPercent,
        alertLevel: getAlertLevel(budgetUsedPercent),
        categoryWise,
        monthlyTotals,
        paymentMethodWise,
        recentTransactions,
        currentMonthLabel: `${MONTH_NAMES[now.getMonth()]} ${now.getFullYear()}`,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Return AI-powered budget insights, top category analysis, and saving tip
 * @route   GET /api/expenses/ai-insight
 */
const getAiInsight = async (req, res, next) => {
  try {
    const now = new Date();
    const currentRange = getMonthRange(now, 0);
    const lastRange = getMonthRange(now, -1);

    const [monthlyBudget, currentMonthExpenses, lastMonthExpenses] = await Promise.all([
      getOrDefaultBudget(),
      Expense.find({ date: { $gte: currentRange.start, $lt: currentRange.end } }),
      Expense.find({ date: { $gte: lastRange.start, $lt: lastRange.end } }),
    ]);

    const analysis = generateAiInsights({
      currentMonthExpenses,
      lastMonthExpenses,
      monthlyBudget,
      now,
    });

    res.json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Optional helper to load realistic 6-month demo data (only inserts if DB empty or ?force=true)
 * @route   POST /api/expenses/seed
 */
const seedDemoData = async (req, res, next) => {
  try {
    const { buildSampleExpenses } = require('../seed/seedData');
    const Budget = require('../models/Budget');
    const existingCount = await Expense.countDocuments();

    if (existingCount > 0 && req.query.force !== 'true') {
      return res.status(409).json({
        success: false,
        message: 'Expenses already exist. Pass ?force=true to append demo data.',
      });
    }

    const samples = buildSampleExpenses();
    await Expense.insertMany(samples);

    const budgetExists = await Budget.findOne({ key: 'current' });
    if (!budgetExists) {
      await Budget.create({ key: 'current', monthlyBudget: 35000 });
    }

    res.status(201).json({
      success: true,
      message: `Loaded ${samples.length} realistic demo transactions across 6 months`,
      count: samples.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getSummary,
  getAiInsight,
  seedDemoData,
};
