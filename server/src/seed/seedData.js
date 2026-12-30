require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { Expense } = require('../models/Expense');
const Budget = require('../models/Budget');

/**
 * Generates a realistic 6-month Indian personal finance dataset relative to today
 * so Dashboard charts, 80%+ budget banner, and AI insights look compelling immediately.
 */
const buildSampleExpenses = () => {
  const now = new Date();
  const makeDate = (monthsAgo, dayOfMonth) => {
    const year = now.getFullYear();
    const month = now.getMonth() - monthsAgo;
    const maxDay = new Date(year, month + 1, 0).getDate();
    const safeDay =
      monthsAgo === 0 ? Math.min(dayOfMonth, Math.max(1, now.getDate())) : Math.min(dayOfMonth, maxDay);
    return new Date(year, month, safeDay, 13, 30, 0);
  };

  return [
    // Current month (total ~ Rs. 29,480 against Rs. 35,000 budget => ~84% Warning!)
    { title: 'House Rent', amount: 11000, category: 'Rent', date: makeDate(0, 2), paymentMethod: 'UPI', note: 'Monthly apartment rent' },
    { title: 'Swiggy Dinner Order', amount: 680, category: 'Food', date: makeDate(0, 3), paymentMethod: 'UPI', note: 'Paneer biryani & dessert' },
    { title: 'Monthly Grocery Haul', amount: 3450, category: 'Food', date: makeDate(0, 4), paymentMethod: 'Card', note: 'D-Mart essentials & veggies' },
    { title: 'Metro Smart Card Recharge', amount: 800, category: 'Travel', date: makeDate(0, 5), paymentMethod: 'UPI', note: 'Commute pass' },
    { title: 'Starbucks Coffee & Snack', amount: 460, category: 'Food', date: makeDate(0, 6), paymentMethod: 'UPI', note: 'Quick catch-up' },
    { title: 'Zudio Casual Shirts', amount: 2490, category: 'Shopping', date: makeDate(0, 8), paymentMethod: 'Card', note: 'Weekend wardrobe refresh' },
    { title: 'Pharmacy & Vitamins', amount: 920, category: 'Health', date: makeDate(0, 9), paymentMethod: 'Cash', note: 'Monthly supplements' },
    { title: 'Netflix & Spotify Duo', amount: 848, category: 'Entertainment', date: makeDate(0, 10), paymentMethod: 'Card', note: 'Auto-debit subscriptions' },
    { title: 'Uber Airport Cab', amount: 1150, category: 'Travel', date: makeDate(0, 11), paymentMethod: 'UPI', note: 'Drop off ride' },
    { title: 'Team Lunch at Cafe', amount: 1850, category: 'Food', date: makeDate(0, 12), paymentMethod: 'Card', note: 'Friday lunch split' },
    { title: 'Blinkit Midnight Snacks', amount: 390, category: 'Food', date: makeDate(0, 13), paymentMethod: 'UPI', note: 'Cold brew & chips' },
    { title: 'Movie Tickets IMAX', amount: 980, category: 'Entertainment', date: makeDate(0, 14), paymentMethod: 'UPI', note: 'Weekend movie night' },
    { title: 'Zomato Lunch Combo', amount: 340, category: 'Food', date: makeDate(0, 15), paymentMethod: 'UPI', note: 'Workday lunch' },
    { title: 'Amazon Desk Lamp', amount: 1399, category: 'Shopping', date: makeDate(0, 16), paymentMethod: 'Card', note: 'LED study lamp' },
    { title: 'Electricity & Wi-Fi Bill', amount: 1790, category: 'Others', date: makeDate(0, 18), paymentMethod: 'UPI', note: 'ACT Fibernet + BESCOM' },
    { title: 'Fresh Fruits & Dairy', amount: 440, category: 'Food', date: makeDate(0, 19), paymentMethod: 'UPI', note: 'Local market' },
    { title: 'Evening Chai & Samosa', amount: 180, category: 'Food', date: makeDate(0, 20), paymentMethod: 'Cash', note: 'Snack break' },
    { title: 'Fuel Refill', amount: 950, category: 'Travel', date: makeDate(0, 21), paymentMethod: 'Card', note: 'Petrol tank' },

    // Last month (total ~ Rs. 26,350)
    { title: 'House Rent', amount: 11000, category: 'Rent', date: makeDate(1, 2), paymentMethod: 'UPI', note: 'Monthly rent' },
    { title: 'Supermarket Groceries', amount: 3800, category: 'Food', date: makeDate(1, 5), paymentMethod: 'Card', note: 'Monthly stock' },
    { title: 'Weekend Outing Dinner', amount: 1650, category: 'Food', date: makeDate(1, 9), paymentMethod: 'UPI', note: 'Family dinner' },
    { title: 'Train Tickets', amount: 2200, category: 'Travel', date: makeDate(1, 12), paymentMethod: 'Card', note: 'Round trip booking' },
    { title: 'Sneakers Sale', amount: 3100, category: 'Shopping', date: makeDate(1, 15), paymentMethod: 'Card', note: 'Running shoes' },
    { title: 'Dental Checkup', amount: 1200, category: 'Health', date: makeDate(1, 18), paymentMethod: 'Cash', note: 'Routine cleaning' },
    { title: 'Concert Pass', amount: 1600, category: 'Entertainment', date: makeDate(1, 22), paymentMethod: 'UPI', note: 'Live music night' },
    { title: 'Utility Bills', amount: 1800, category: 'Others', date: makeDate(1, 25), paymentMethod: 'UPI', note: 'Power + broadband' },

    // 2 months ago (~ Rs. 22,900)
    { title: 'House Rent', amount: 11000, category: 'Rent', date: makeDate(2, 2), paymentMethod: 'UPI', note: '' },
    { title: 'Groceries & Dining', amount: 4900, category: 'Food', date: makeDate(2, 8), paymentMethod: 'UPI', note: '' },
    { title: 'Cab & Fuel', amount: 2100, category: 'Travel', date: makeDate(2, 13), paymentMethod: 'Card', note: '' },
    { title: 'Gadget Accessories', amount: 1900, category: 'Shopping', date: makeDate(2, 18), paymentMethod: 'Card', note: '' },
    { title: 'Gym Membership', amount: 1500, category: 'Health', date: makeDate(2, 20), paymentMethod: 'UPI', note: '' },
    { title: 'OTT & Gaming', amount: 1500, category: 'Entertainment', date: makeDate(2, 24), paymentMethod: 'Card', note: '' },

    // 3 months ago (~ Rs. 28,200)
    { title: 'House Rent', amount: 11000, category: 'Rent', date: makeDate(3, 2), paymentMethod: 'UPI', note: '' },
    { title: 'Groceries & Takeout', amount: 6100, category: 'Food', date: makeDate(3, 7), paymentMethod: 'UPI', note: '' },
    { title: 'Short Trip Booking', amount: 5400, category: 'Travel', date: makeDate(3, 14), paymentMethod: 'Card', note: '' },
    { title: 'Festive Clothing', amount: 3200, category: 'Shopping', date: makeDate(3, 20), paymentMethod: 'Card', note: '' },
    { title: 'Medicine & Clinic', amount: 1000, category: 'Health', date: makeDate(3, 22), paymentMethod: 'Cash', note: '' },
    { title: 'Internet & Gas', amount: 1500, category: 'Others', date: makeDate(3, 26), paymentMethod: 'UPI', note: '' },

    // 4 months ago (~ Rs. 21,600)
    { title: 'House Rent', amount: 11000, category: 'Rent', date: makeDate(4, 2), paymentMethod: 'UPI', note: '' },
    { title: 'Food & Cafes', amount: 4600, category: 'Food', date: makeDate(4, 10), paymentMethod: 'UPI', note: '' },
    { title: 'Commute Pass', amount: 1800, category: 'Travel', date: makeDate(4, 15), paymentMethod: 'UPI', note: '' },
    { title: 'Books & Stationery', amount: 1400, category: 'Others', date: makeDate(4, 19), paymentMethod: 'Card', note: '' },
    { title: 'Movies & Streaming', amount: 1300, category: 'Entertainment', date: makeDate(4, 23), paymentMethod: 'Card', note: '' },
    { title: 'Pharmacy', amount: 1500, category: 'Health', date: makeDate(4, 27), paymentMethod: 'Cash', note: '' },

    // 5 months ago (~ Rs. 24,500)
    { title: 'House Rent', amount: 11000, category: 'Rent', date: makeDate(5, 2), paymentMethod: 'UPI', note: '' },
    { title: 'Monthly Groceries', amount: 5200, category: 'Food', date: makeDate(5, 9), paymentMethod: 'Card', note: '' },
    { title: 'Travel & Fuel', amount: 2800, category: 'Travel', date: makeDate(5, 14), paymentMethod: 'UPI', note: '' },
    { title: 'Home Essentials', amount: 2600, category: 'Shopping', date: makeDate(5, 18), paymentMethod: 'Card', note: '' },
    { title: 'Bills & Misc', amount: 1600, category: 'Others', date: makeDate(5, 24), paymentMethod: 'UPI', note: '' },
    { title: 'Weekend Cinema', amount: 1300, category: 'Entertainment', date: makeDate(5, 26), paymentMethod: 'UPI', note: '' },
  ];
};

const runSeed = async () => {
  await connectDB();
  await Expense.deleteMany({});
  const samples = buildSampleExpenses();
  await Expense.insertMany(samples);
  await Budget.findOneAndUpdate(
    { key: 'current' },
    { key: 'current', monthlyBudget: 35000 },
    { upsert: true, new: true }
  );
  console.log(`Seeded ${samples.length} sample expenses and set monthly budget to Rs.35,000.`);
  await mongoose.connection.close();
};

if (require.main === module) {
  runSeed().catch((err) => {
    console.error('Seeding failed:', err);
    process.exit(1);
  });
}

module.exports = { buildSampleExpenses };
