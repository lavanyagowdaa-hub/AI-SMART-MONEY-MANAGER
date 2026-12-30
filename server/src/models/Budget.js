const mongoose = require('mongoose');

/**
 * Budget Schema
 * Stores the user's active monthly budget limit.
 * Using a unique `key` ('current') keeps updates idempotent via findOneAndUpdate + upsert.
 */
const budgetSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'current',
    },
    monthlyBudget: {
      type: Number,
      required: [true, 'Monthly budget is required'],
      min: [0, 'Monthly budget cannot be negative'],
      default: 25000,
    },
    currency: {
      type: String,
      default: 'INR',
    },
  },
  {
    timestamps: true,
  }
);

const Budget = mongoose.model('Budget', budgetSchema);

module.exports = Budget;
