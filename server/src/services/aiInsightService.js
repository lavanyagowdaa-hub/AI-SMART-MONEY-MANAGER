const { CATEGORIES } = require('../models/Expense');

/**
 * Formats a number in clean Indian-style rupee notation (e.g., Rs.2,000).
 */
const formatRs = (value) => {
  const rounded = Math.round(Number(value) || 0);
  return `Rs.${rounded.toLocaleString('en-IN')}`;
};

/**
 * Returns start/end boundaries for a month offset relative to `referenceDate`.
 * offset = 0 => current month, offset = -1 => previous month.
 */
const getMonthRange = (referenceDate = new Date(), offset = 0) => {
  const start = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth() + offset,
    1,
    0,
    0,
    0,
    0
  );
  const end = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth() + offset + 1,
    1,
    0,
    0,
    0,
    0
  );
  const daysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  return { start, end, daysInMonth };
};

/**
 * Computes category-wise totals for a list of expense documents.
 */
const aggregateByCategory = (expenses) => {
  const map = {};
  CATEGORIES.forEach((cat) => {
    map[cat] = { amount: 0, count: 0 };
  });

  expenses.forEach((exp) => {
    const cat = CATEGORIES.includes(exp.category) ? exp.category : 'Others';
    map[cat].amount += Number(exp.amount) || 0;
    map[cat].count += 1;
  });

  return map;
};

/**
 * Deterministic AI Personal Finance Insight Engine.
 *
 * Analyzes current month vs last month spending patterns to produce:
 *  - Highest spending category & share percentage
 *  - Month-over-month delta and daily burn-rate projection
 *  - Exactly 3 actionable Smart Insights with Rs. savings estimates
 *  - 1 tailored Saving Tip based on spending behavior
 *  - A Financial Health Score (0-100) with transparent breakdown
 */
const generateAiInsights = ({ currentMonthExpenses, lastMonthExpenses, monthlyBudget, now = new Date() }) => {
  const currentTotal = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const lastTotal = lastMonthExpenses.reduce((sum, e) => sum + e.amount, 0);

  const { daysInMonth } = getMonthRange(now, 0);
  const elapsedDays = Math.max(1, now.getDate());
  const daysRemaining = Math.max(0, daysInMonth - elapsedDays);

  const dailyAverage = currentTotal / elapsedDays;
  const projectedSpend = Math.round(dailyAverage * daysInMonth);
  const budgetUsedPercent = monthlyBudget > 0 ? Math.round((currentTotal / monthlyBudget) * 1000) / 10 : 0;

  // Empty-state friendly response when user has no expenses yet this month
  if (currentMonthExpenses.length === 0) {
    return {
      hasData: false,
      summary: {
        currentTotal: 0,
        lastTotal: Math.round(lastTotal),
        monthlyBudget,
        budgetUsedPercent: 0,
        projectedSpend: 0,
        dailyAverage: 0,
        daysRemaining,
        monthOverMonthChange: lastTotal > 0 ? -100 : 0,
        topCategory: null,
      },
      healthScore: {
        score: lastTotal === 0 ? 100 : 95,
        grade: 'Fresh Start',
        breakdown: [
          { label: 'Budget Discipline', score: 100 },
          { label: 'Burn Rate Pace', score: 100 },
          { label: 'Category Balance', score: 90 },
          { label: 'Monthly Trend', score: 95 },
        ],
      },
      insights: [
        {
          id: 'start-tracking',
          title: 'Start Logging Expenses',
          message: 'Add your first few expenses this month so the AI Advisor can detect your highest spending category and compute personalized savings goals.',
          category: 'General',
          severity: 'info',
          potentialSavings: 0,
          metric: '0 txns',
        },
        {
          id: 'budget-rule',
          title: 'Apply the 50/30/20 Rule',
          message:
            monthlyBudget > 0
              ? `With a ${formatRs(monthlyBudget)} monthly budget, aim to keep essentials near ${formatRs(monthlyBudget * 0.5)}, lifestyle near ${formatRs(monthlyBudget * 0.3)}, and savings at ${formatRs(monthlyBudget * 0.2)}.`
              : 'Set a monthly budget in Budget Settings to unlock real-time 80% warning and 100% overspend alerts.',
          category: 'Budget',
          severity: 'tip',
          potentialSavings: Math.round(monthlyBudget * 0.2),
          metric: '20% goal',
        },
        {
          id: 'daily-allowance',
          title: 'Know Your Daily Safe Limit',
          message:
            monthlyBudget > 0
              ? `You can spend roughly ${formatRs(monthlyBudget / daysInMonth)} per day this month while staying completely within your budget.`
              : 'Track daily expenses across Food, Travel, and Shopping to uncover hidden micro-spend leaks.',
          category: 'Pacing',
          severity: 'positive',
          potentialSavings: 0,
          metric: monthlyBudget > 0 ? `${formatRs(monthlyBudget / daysInMonth)}/day` : 'Set budget',
        },
      ],
      savingTip: {
        title: 'Automate Your First Saving Rule',
        message: 'Log every UPI, Cash, and Card purchase as soon as it happens. Most people uncover 12–18% in invisible impulse spending in the very first month.',
        tag: 'Habit Builder',
      },
      categoryComparison: CATEGORIES.map((category) => ({
        category,
        current: 0,
        previous: 0,
        diffPercent: 0,
      })),
      paymentBreakdown: [
        { method: 'UPI', amount: 0, count: 0, percent: 0 },
        { method: 'Card', amount: 0, count: 0, percent: 0 },
        { method: 'Cash', amount: 0, count: 0, percent: 0 },
      ],
    };
  }

  const currentByCat = aggregateByCategory(currentMonthExpenses);
  const lastByCat = aggregateByCategory(lastMonthExpenses);

  // Rank categories by current month spend
  const rankedCategories = CATEGORIES.map((category) => {
    const current = Math.round(currentByCat[category].amount);
    const previous = Math.round(lastByCat[category].amount);
    const share = currentTotal > 0 ? Math.round((current / currentTotal) * 100) : 0;
    const diffPercent =
      previous > 0
        ? Math.round(((current - previous) / previous) * 100)
        : current > 0
          ? 100
          : 0;
    return {
      category,
      current,
      previous,
      count: currentByCat[category].count,
      share,
      diffPercent,
    };
  }).sort((a, b) => b.current - a.current);

  const topCat = rankedCategories[0];
  const monthOverMonthChange =
    lastTotal > 0
      ? Math.round(((currentTotal - lastTotal) / lastTotal) * 100)
      : 0;

  // Payment method distribution & pattern analysis
  const paymentMap = { UPI: { amount: 0, count: 0 }, Card: { amount: 0, count: 0 }, Cash: { amount: 0, count: 0 } };
  let weekendSpend = 0;
  let weekdaySpend = 0;

  currentMonthExpenses.forEach((exp) => {
    const method = paymentMap[exp.paymentMethod] ? exp.paymentMethod : 'UPI';
    paymentMap[method].amount += exp.amount;
    paymentMap[method].count += 1;

    const day = new Date(exp.date).getDay();
    if (day === 0 || day === 6) {
      weekendSpend += exp.amount;
    } else {
      weekdaySpend += exp.amount;
    }
  });

  const paymentBreakdown = Object.entries(paymentMap)
    .map(([method, stats]) => ({
      method,
      amount: Math.round(stats.amount),
      count: stats.count,
      percent: currentTotal > 0 ? Math.round((stats.amount / currentTotal) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  // Build 3 Smart Insights
  const insights = [];

  // Insight 1: Highest Spending Category + 20% reduction savings target
  const targetReductionRate = topCat.category === 'Rent' ? 0.1 : 0.2;
  const targetReductionPct = Math.round(targetReductionRate * 100);
  const potentialTopSavings = Math.round(topCat.current * targetReductionRate);
  insights.push({
    id: 'top-category',
    title: `Top Spend: ${topCat.category}`,
    message: `You spent ${topCat.share}% on ${topCat.category} (${formatRs(topCat.current)})${
      topCat.previous > 0
        ? topCat.diffPercent === 0
          ? ', matching last month'
          : `, which is ${Math.abs(topCat.diffPercent)}% ${topCat.diffPercent > 0 ? 'higher' : 'lower'} than last month`
        : ''
    }. Try to reduce it by ${targetReductionPct}% to save ${formatRs(potentialTopSavings)} next month.`,
    category: topCat.category,
    severity: topCat.share >= 35 ? 'warning' : 'info',
    potentialSavings: potentialTopSavings,
    metric: `${topCat.share}% share`,
  });

  // Insight 2: Month-over-Month Comparison (or second-biggest discretionary spike)
  if (lastTotal > 0) {
    const absDiff = Math.abs(Math.round(currentTotal - lastTotal));
    if (monthOverMonthChange > 10) {
      insights.push({
        id: 'mom-comparison',
        title: 'Spending Up vs Last Month',
        message: `Your total spending is ${monthOverMonthChange}% higher than last month (${formatRs(currentTotal)} vs ${formatRs(lastTotal)}). Trimming the extra ${formatRs(absDiff)} brings you back to last month's baseline.`,
        category: 'Trend',
        severity: monthOverMonthChange >= 25 ? 'alert' : 'warning',
        potentialSavings: absDiff,
        metric: `+${monthOverMonthChange}% MoM`,
      });
    } else if (monthOverMonthChange < -5) {
      insights.push({
        id: 'mom-comparison',
        title: 'Great Drop in Spending',
        message: `Awesome discipline! You spent ${Math.abs(monthOverMonthChange)}% less than last month, saving ${formatRs(absDiff)} so far. Keep this momentum to boost your emergency fund.`,
        category: 'Trend',
        severity: 'positive',
        potentialSavings: absDiff,
        metric: `${monthOverMonthChange}% MoM`,
      });
    } else {
      insights.push({
        id: 'mom-comparison',
        title: 'Steady Monthly Pattern',
        message: `Your spending is tightly aligned with last month (${monthOverMonthChange >= 0 ? '+' : ''}${monthOverMonthChange}% change, ${formatRs(currentTotal)} vs ${formatRs(lastTotal)}). Look for small recurring subscriptions to cut next.`,
        category: 'Trend',
        severity: 'positive',
        potentialSavings: Math.round(currentTotal * 0.08),
        metric: `${monthOverMonthChange >= 0 ? '+' : ''}${monthOverMonthChange}% MoM`,
      });
    }
  } else {
    const secondCat = rankedCategories.find((c) => c.category !== topCat.category && c.current > 0);
    if (secondCat) {
      const saveAmt = Math.round(secondCat.current * 0.15);
      insights.push({
        id: 'second-category',
        title: `Watch ${secondCat.category} Outflows`,
        message: `${secondCat.category} is your #2 expense at ${secondCat.share}% (${formatRs(secondCat.current)} across ${secondCat.count} transaction${secondCat.count > 1 ? 's' : ''}). Cutting 15% here saves ${formatRs(saveAmt)} monthly.`,
        category: secondCat.category,
        severity: 'info',
        potentialSavings: saveAmt,
        metric: `${secondCat.share}% share`,
      });
    } else {
      insights.push({
        id: 'diversify',
        title: 'Single-Category Concentration',
        message: `All logged expenses this month are in ${topCat.category}. Continue tracking other categories like Travel, Bills, and Shopping for sharper AI recommendations.`,
        category: topCat.category,
        severity: 'info',
        potentialSavings: Math.round(currentTotal * 0.1),
        metric: '100% single',
      });
    }
  }

  // Insight 3: Budget Pacing & Projected Month-End Spend
  if (monthlyBudget > 0) {
    const projectedGap = Math.round(projectedSpend - monthlyBudget);
    if (currentTotal >= monthlyBudget) {
      insights.push({
        id: 'budget-pace',
        title: 'Budget Exceeded Alert',
        message: `You have already crossed your ${formatRs(monthlyBudget)} budget by ${formatRs(currentTotal - monthlyBudget)}. Pause non-essential spending for the remaining ${daysRemaining} day${daysRemaining === 1 ? '' : 's'}.`,
        category: 'Budget',
        severity: 'alert',
        potentialSavings: Math.round(currentTotal - monthlyBudget),
        metric: `${budgetUsedPercent}% used`,
      });
    } else if (projectedGap > 0) {
      const safeDaily = daysRemaining > 0 ? Math.max(0, (monthlyBudget - currentTotal) / daysRemaining) : 0;
      insights.push({
        id: 'budget-pace',
        title: 'Projected to Overshoot Budget',
        message: `At ${formatRs(dailyAverage)}/day, you may spend ${formatRs(projectedSpend)} by month end (${formatRs(projectedGap)} over budget). Cap daily spend at ${formatRs(safeDaily)} for the next ${daysRemaining} day${daysRemaining === 1 ? '' : 's'}.`,
        category: 'Budget',
        severity: 'warning',
        potentialSavings: projectedGap,
        metric: `${formatRs(projectedSpend)} est.`,
      });
    } else {
      const buffer = Math.round(monthlyBudget - projectedSpend);
      insights.push({
        id: 'budget-pace',
        title: 'Healthy Budget Trajectory',
        message: `At your current pace (${formatRs(dailyAverage)}/day), you are projected to finish at ${formatRs(projectedSpend)} — leaving a ${formatRs(buffer)} surplus below your ${formatRs(monthlyBudget)} budget.`,
        category: 'Budget',
        severity: 'positive',
        potentialSavings: buffer,
        metric: `${formatRs(buffer)} left`,
      });
    }
  } else {
    insights.push({
      id: 'budget-pace',
      title: 'Forecasted Month-End Spend',
      message: `Based on ${formatRs(dailyAverage)}/day over ${elapsedDays} days, your projected month-end spend is ${formatRs(projectedSpend)}. Set a budget target to get proactive overspend warnings.`,
      category: 'Pacing',
      severity: 'info',
      potentialSavings: Math.round(projectedSpend * 0.1),
      metric: `${formatRs(projectedSpend)} est.`,
    });
  }

  // Tailored Saving Tip based on actual behavioral pattern
  const dominantMethod = paymentBreakdown[0];
  const weekendShare = currentTotal > 0 ? Math.round((weekendSpend / currentTotal) * 100) : 0;
  const smallTxns = currentMonthExpenses.filter((e) => e.amount <= 500);
  const smallTxnSum = smallTxns.reduce((s, e) => s + e.amount, 0);

  let savingTip;
  if (dominantMethod && dominantMethod.method === 'UPI' && smallTxns.length >= 4) {
    savingTip = {
      title: 'Curb Frictionless UPI Micro-Spends',
      message: `You made ${smallTxns.length} small purchases under Rs.500 totaling ${formatRs(smallTxnSum)}, mostly via ${dominantMethod.method}. Batching small buys into a weekly list could easily save ${formatRs(smallTxnSum * 0.25)} each month.`,
      tag: 'UPI Pattern',
    };
  } else if (weekendShare >= 38 && weekendSpend > 0) {
    savingTip = {
      title: 'Set a Weekend Spending Cap',
      message: `${weekendShare}% of your monthly spending (${formatRs(weekendSpend)}) happens on Saturdays and Sundays. Try a fixed weekend allowance — saving just 20% puts ${formatRs(weekendSpend * 0.2)} back in your pocket.`,
      tag: 'Weekend Spike',
    };
  } else if (topCat.category === 'Food' && topCat.share >= 25) {
    savingTip = {
      title: 'Try a 4-Day Meal Prep Challenge',
      message: `Food takes up ${topCat.share}% of your spending (${formatRs(topCat.current)}). Replacing 3 takeout orders per week with home-cooked meals can unlock ${formatRs(Math.max(1200, topCat.current * 0.25))}/month in recurring savings.`,
      tag: 'Smart Food Habit',
    };
  } else if (topCat.category === 'Shopping' && topCat.share >= 20) {
    savingTip = {
      title: 'Use the 48-Hour Wishlist Rule',
      message: `Shopping accounts for ${topCat.share}% (${formatRs(topCat.current)}) of your outflows. Waiting 48 hours before non-essential checkouts cuts impulse buys by ~30% (about ${formatRs(topCat.current * 0.3)}/month).`,
      tag: 'Impulse Control',
    };
  } else if (budgetUsedPercent >= 80) {
    savingTip = {
      title: 'Switch to a No-Spend Week',
      message: `You've used ${budgetUsedPercent}% of your budget. Running a 5-day essentials-only challenge (groceries, commute, bills only) protects your remaining balance and builds strong financial discipline.`,
      tag: 'Budget Defense',
    };
  } else {
    savingTip = {
      title: 'Pay Yourself First on Day 1',
      message: `You still have solid breathing room this month. Consider transferring ${formatRs(Math.max(1000, (monthlyBudget - projectedSpend) * 0.5 || currentTotal * 0.15))} into a SIP or high-yield savings account before discretionary spending ramps up.`,
      tag: 'Wealth Building',
    };
  }

  // Financial Health Score (0-100)
  const budgetScore =
    monthlyBudget <= 0
      ? 72
      : budgetUsedPercent <= 70
        ? 96
        : budgetUsedPercent <= 85
          ? 82
          : budgetUsedPercent <= 100
            ? 62
            : Math.max(20, Math.round(100 - (budgetUsedPercent - 100) * 1.5 - 45));

  const paceRatio = monthlyBudget > 0 ? projectedSpend / monthlyBudget : 0.8;
  const paceScore =
    paceRatio <= 0.85
      ? 95
      : paceRatio <= 1.0
        ? 82
        : paceRatio <= 1.15
          ? 60
          : Math.max(25, Math.round(100 - (paceRatio - 1) * 110));

  const balanceScore =
    topCat.share <= 35
      ? 92
      : topCat.share <= 50
        ? 75
        : topCat.share <= 65
          ? 58
          : 42;

  const trendScore =
    lastTotal <= 0
      ? 80
      : monthOverMonthChange <= -5
        ? 96
        : monthOverMonthChange <= 10
          ? 82
          : monthOverMonthChange <= 25
            ? 62
            : 40;

  const totalScore = Math.round(
    budgetScore * 0.35 + paceScore * 0.25 + balanceScore * 0.2 + trendScore * 0.2
  );

  const grade =
    totalScore >= 85
      ? 'Excellent'
      : totalScore >= 70
        ? 'Good'
        : totalScore >= 50
          ? 'Needs Attention'
          : 'Critical';

  return {
    hasData: true,
    summary: {
      currentTotal: Math.round(currentTotal),
      lastTotal: Math.round(lastTotal),
      monthlyBudget,
      budgetUsedPercent,
      projectedSpend,
      dailyAverage: Math.round(dailyAverage),
      daysRemaining,
      monthOverMonthChange,
      topCategory: topCat,
      weekdaySpend: Math.round(weekdaySpend),
      weekendSpend: Math.round(weekendSpend),
    },
    healthScore: {
      score: totalScore,
      grade,
      breakdown: [
        { label: 'Budget Discipline', score: Math.round(budgetScore) },
        { label: 'Burn Rate Pace', score: Math.round(paceScore) },
        { label: 'Category Balance', score: Math.round(balanceScore) },
        { label: 'Monthly Trend', score: Math.round(trendScore) },
      ],
    },
    insights,
    savingTip,
    categoryComparison: rankedCategories.filter((c) => c.current > 0 || c.previous > 0),
    paymentBreakdown,
  };
};

module.exports = {
  generateAiInsights,
  getMonthRange,
  aggregateByCategory,
};
