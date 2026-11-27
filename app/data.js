// HomeLedger — the Alvarez household's November 2026 figures.
// One fictional family of four (two adults, two children), all amounts in US dollars.
// data.js holds the numbers only; pages.js turns them into pages, charts.js draws them.

export const HOUSEHOLD = {
  name: 'The Alvarez Family',
  members: 'Maya & Daniel, Sofia (9) and Leo (6)',
  month: 'November 2026',
  monthLabel: 'Nov 2026',
  daysInMonth: 30,
  dayOfMonth: 28,
  currency: 'USD',
};

// Monthly take-home pay, by source. The budget planner lets the family edit these.
export const INCOME = [
  { id: 'inc-maya', label: 'Maya — school nurse', amount: 4200, kind: 'salary' },
  { id: 'inc-daniel', label: 'Daniel — warehouse', amount: 2350, kind: 'salary' },
  { id: 'inc-side', label: 'Weekend tutoring (Maya)', amount: 300, kind: 'extra' },
];

// The monthly plan: what the family intends to spend in each envelope, and what
// they have actually spent so far this month (28 of 30 days gone). "spent" is the
// running total; the envelopes page and the dashboard both read it.
export const PLAN = [
  { id: 'housing', label: 'Housing', note: 'Mortgage + insurance', planned: 1850, spent: 1850, group: 'Needs', color: '#2f6f6a' },
  { id: 'groceries', label: 'Groceries', note: 'Weekly shop, 4 trips', planned: 720, spent: 648, group: 'Needs', color: '#4c9a6c' },
  { id: 'utilities', label: 'Utilities', note: 'Power, water, internet, phones', planned: 310, spent: 287, group: 'Needs', color: '#5b8db8' },
  { id: 'transport', label: 'Transport', note: 'Fuel, bus passes, car insurance', planned: 420, spent: 392, group: 'Needs', color: '#7a6fb8' },
  { id: 'debt', label: 'Debt payment', note: 'Car loan, $350 fixed', planned: 350, spent: 350, group: 'Needs', color: '#8a6d4b' },
  { id: 'kids', label: 'Kids & school', note: 'Lunches, activities, supplies', planned: 380, spent: 341, group: 'Needs', color: '#b87a4c' },
  { id: 'health', label: 'Health', note: 'Pharmacy, dentist, glasses', planned: 260, spent: 214, group: 'Needs', color: '#c05a6e' },
  { id: 'dining', label: 'Dining out', note: 'Friday pizza + one restaurant', planned: 240, spent: 263, group: 'Wants', color: '#d99a3d' },
  { id: 'fun', label: 'Entertainment', note: 'Streaming, movies, books', planned: 150, spent: 118, group: 'Wants', color: '#d9b23d' },
  { id: 'clothing', label: 'Clothing', note: 'Winter coats for the kids', planned: 120, spent: 96, group: 'Wants', color: '#9ab84c' },
  { id: 'personal', label: 'Personal', note: 'Haircuts, toiletries', planned: 180, spent: 172, group: 'Wants', color: '#4cb8a5' },
  { id: 'subs', label: 'Subscriptions', note: 'Music, cloud, apps', planned: 65, spent: 65, group: 'Wants', color: '#6b7f8f' },
  { id: 'home', label: 'Home & garden', note: 'Repairs, bulbs, tools', planned: 145, spent: 121, group: 'Wants', color: '#a06bb8' },
  { id: 'gifts', label: 'Gifts & giving', note: 'Birthdays, charity', planned: 110, spent: 85, group: 'Wants', color: '#b85a8a' },
  { id: 'pets', label: 'Pet care', note: 'Food + vet for Biscuit', planned: 85, spent: 79, group: 'Wants', color: '#7f8f4c' },
  { id: 'misc', label: 'Miscellaneous', note: 'The unplanned stuff', planned: 90, spent: 74, group: 'Wants', color: '#8f8f8f' },
];

// What the family actually spent in the last few months, per group, for the
// spending page's comparison chart. Values are totals for the whole month.
export const HISTORY = [
  { month: 'Aug', needs: 3960, wants: 1180, saved: 1710 },
  { month: 'Sep', needs: 4085, wants: 1245, saved: 1520 },
  { month: 'Oct', needs: 4010, wants: 1090, saved: 1750 },
  { month: 'Nov', needs: 4082, wants: 1073, saved: 1695 },
];

// Savings goals: what each one is for, the target, what is saved already, and
// how much of this month's leftover the family puts toward it.
export const GOALS = [
  { id: 'emergency', label: 'Emergency fund', detail: '3 months of needs, kept in a high-yield savings account', target: 12000, saved: 8300, monthly: 550 },
  { id: 'vacation', label: 'Summer road trip', detail: 'Two weeks driving the coast, July 2027', target: 2400, saved: 1180, monthly: 220 },
  { id: 'car', label: 'Next car down payment', detail: 'Replace the 2013 sedan before it strands us', target: 5000, saved: 2050, monthly: 300 },
  { id: 'college', label: "Kids' college fund", detail: 'Small monthly deposits, started when Sofia was born', target: 10000, saved: 3400, monthly: 305 },
];

// The ledger: every purchase the family logged this month, newest first.
export const TRANSACTIONS = [
  { date: 'Nov 28', merchant: 'GreenMart groceries', category: 'Groceries', amount: -86.40, note: 'Weekly shop' },
  { date: 'Nov 27', merchant: 'City bus passes', category: 'Transport', amount: -72.00, note: 'December passes, both adults' },
  { date: 'Nov 27', merchant: 'Tutoring — Alvarez', category: 'Income', amount: 150.00, note: 'Saturday session' },
  { date: 'Nov 26', merchant: 'Paws & Claws vet', category: 'Pet care', amount: -64.00, note: 'Biscuit check-up' },
  { date: 'Nov 25', merchant: 'Sunrise Pharmacy', category: 'Health', amount: -38.50, note: 'Prescription refill' },
  { date: 'Nov 24', merchant: 'Corner Pizza', category: 'Dining out', amount: -42.75, note: 'Friday pizza night' },
  { date: 'Nov 23', merchant: 'Power & Light Co.', category: 'Utilities', amount: -128.30, note: 'November electric bill' },
  { date: 'Nov 22', merchant: 'GreenMart groceries', category: 'Groceries', amount: -91.20, note: 'Weekly shop' },
  { date: 'Nov 21', merchant: 'Kids swim lessons', category: 'Kids & school', amount: -95.00, note: 'November term' },
  { date: 'Nov 20', merchant: 'AutoShield Insurance', category: 'Transport', amount: -150.00, note: 'Monthly car insurance' },
  { date: 'Nov 19', merchant: 'BookNook', category: 'Entertainment', amount: -24.90, note: 'Two paperbacks' },
  { date: 'Nov 18', merchant: 'Payroll — Maya', category: 'Income', amount: 2100.00, note: 'Biweekly pay, second half' },
  { date: 'Nov 17', merchant: 'Thrift Corner', category: 'Clothing', amount: -31.00, note: 'Winter coats, both kids' },
  { date: 'Nov 15', merchant: 'GreenMart groceries', category: 'Groceries', amount: -104.55, note: 'Weekly shop + pantry stock-up' },
  { date: 'Nov 14', merchant: 'Riverside Bistro', category: 'Dining out', amount: -68.40, note: 'Date night' },
  { date: 'Nov 12', merchant: 'City Water', category: 'Utilities', amount: -54.60, note: 'Water bill' },
  { date: 'Nov 10', merchant: 'Fuel — QuickStop', category: 'Transport', amount: -46.20, note: 'Full tank' },
  { date: 'Nov 8', merchant: 'GreenMart groceries', category: 'Groceries', amount: -88.75, note: 'Weekly shop' },
  { date: 'Nov 5', merchant: 'Payroll — Daniel', category: 'Income', amount: 1175.00, note: 'Biweekly pay, first half' },
  { date: 'Nov 3', merchant: 'Mortgage — FirstBank', category: 'Housing', amount: -1850.00, note: 'Monthly mortgage' },
];

// Bills still to land before the month ends, and the ones already paid.
export const BILLS = [
  { label: 'Internet — FastNet', due: 'Nov 29', amount: 65.00, status: 'due' },
  { label: 'Phone plan — both lines', due: 'Nov 30', amount: 50.00, status: 'due' },
  { label: 'Car loan — FirstBank', due: 'Nov 30', amount: 350.00, status: 'paid' },
  { label: 'Mortgage — FirstBank', due: 'Nov 3', amount: 1850.00, status: 'paid' },
  { label: 'Electric — Power & Light', due: 'Nov 23', amount: 128.30, status: 'paid' },
  { label: 'Water — City Water', due: 'Nov 12', amount: 54.60, status: 'paid' },
];

// Money-saving tips the family actually uses, each with a realistic monthly saving.
export const TIPS = [
  { title: 'Cook the Friday pizza at home', save: 96, detail: 'Takeout pizza runs $42.75 a week. Dough, sauce and toppings from the weekly shop cost about $18 — the same Friday ritual, $96 a month cheaper.' },
  { title: 'Meal-plan before the weekly shop', save: 85, detail: 'A list written from the pantry stops the $20 of impulse buys that used to sneak into every GreenMart trip. Four trips a month, about $85 saved.' },
  { title: 'One streaming service at a time', save: 28, detail: 'The family watches one show at a time. Rotating a single $14 subscription instead of keeping three live saves $28 a month.' },
  { title: 'Pack school lunches four days a week', save: 64, detail: 'Cafeteria lunch is $4.50 a child. Home-packed lunches cost about $1.80, and Friday stays a cafeteria treat. Two kids, 16 school days: $64 saved.' },
  { title: 'Wash clothes cold, hang-dry the heavy stuff', save: 22, detail: 'Cold washes and line-drying towels and jeans cut the electric bill by roughly $22 a month — and the clothes last longer.' },
  { title: 'The 48-hour rule for non-essentials', save: 45, detail: 'Anything that is not food, fuel or a bill waits 48 hours before buying. About a third of the wants never get bought: roughly $45 a month stays in the account.' },
  { title: 'Library first for books and films', save: 31, detail: 'The public library lends the same paperbacks and movies the family used to buy. Two books and one film a month is about $31 saved.' },
  { title: 'Compare car insurance every renewal', save: 18, detail: 'Three quotes at renewal time took an hour and cut the premium from $168 to $150 a month — $18 a month, $216 a year.' },
];

// The 50 / 30 / 20 guide the budget page measures the plan against.
export const GUIDE = { needs: 50, wants: 30, savings: 20 };

export function money(n) {
  const sign = n < 0 ? '−' : '';
  return sign + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function totalIncome() {
  return INCOME.reduce((sum, row) => sum + row.amount, 0);
}

export function totalPlanned() {
  return PLAN.reduce((sum, row) => sum + row.planned, 0);
}

export function totalSpent() {
  return PLAN.reduce((sum, row) => sum + row.spent, 0);
}

export function groupTotals() {
  const out = {};
  for (const row of PLAN) {
    out[row.group] = out[row.group] || { planned: 0, spent: 0 };
    out[row.group].planned += row.planned;
    out[row.group].spent += row.spent;
  }
  return out;
}
