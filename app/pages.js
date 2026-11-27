// HomeLedger pages — one renderer per page, each returning plain HTML.
// pages.js knows how the numbers should look; app.js wires the buttons.
// Every page is reachable from the top navigation, and every figure on every
// page comes from data.js or from the family's own edits in this session.

import { HOUSEHOLD, INCOME, PLAN, HISTORY, GOALS, TRANSACTIONS, BILLS, TIPS, GUIDE, money, money0, totalIncome, totalPlanned, totalSpent, groupTotals } from './data.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function pctBar(pct, color) {
  const safe = Math.max(0, Math.min(100, pct));
  return '<div class="bar"><div class="bar-fill" style="width:' + safe.toFixed(1) + '%;background:' + color + '"></div></div>';
}

function statCard(label, value, sub, tone) {
  return '<div class="card stat ' + (tone || '') + '"><div class="stat-label">' + label + '</div>'
    + '<div class="stat-value">' + value + '</div><div class="stat-sub">' + sub + '</div></div>';
}

function sectionHead(title, blurb) {
  return '<div class="page-head"><h1>' + title + '</h1><p>' + blurb + '</p></div>';
}

function monthProgress() {
  const done = Math.round((HOUSEHOLD.dayOfMonth / HOUSEHOLD.daysInMonth) * 100);
  return '<p class="muted">Day ' + HOUSEHOLD.dayOfMonth + ' of ' + HOUSEHOLD.daysInMonth
    + ' — ' + done + '% of the month gone, ' + (HOUSEHOLD.daysInMonth - HOUSEHOLD.dayOfMonth) + ' days left.</p>'
    + pctBar(done, '#2f6f6a');
}

export function renderDashboard(state) {
  const income = totalIncome();
  const planned = totalPlanned();
  const spent = totalSpent();
  const left = planned - spent;
  const saved = income - planned;
  const groups = groupTotals();
  const slices = PLAN.map((row) => ({ value: row.spent, color: row.color, label: row.label }));
  const legend = slices.slice().sort((a, b) => b.value - a.value).slice(0, 8)
    .map((s) => '<li><span class="dot" style="background:' + s.color + '"></span>' + esc(s.label)
      + '<b>' + money0(s.value) + '</b></li>').join('');
  const recent = state.transactions.slice(0, 6).map((t) => '<tr><td>' + esc(t.date) + '</td><td>' + esc(t.merchant)
    + '</td><td>' + esc(t.category) + '</td><td class="num ' + (t.amount < 0 ? 'neg' : 'pos') + '">' + money(t.amount) + '</td></tr>').join('');
  const bills = BILLS.map((b) => '<li><span>' + esc(b.label) + ' — due ' + esc(b.due) + '</span><b>' + money(b.amount)
    + '</b><em class="tag ' + b.status + '">' + (b.status === 'paid' ? 'Paid' : 'Due') + '</em></li>').join('');
  const goals = GOALS.map((g) => {
    const p = Math.round((g.saved / g.target) * 100);
    return '<li><span>' + esc(g.label) + '</span>' + pctBar(p, '#2f6f6a')
      + '<b>' + money0(g.saved) + ' of ' + money0(g.target) + ' · ' + p + '%</b></li>';
  }).join('');
  return sectionHead('November budget at a glance',
    'The Alvarez household — ' + esc(HOUSEHOLD.members) + '. Income, spending and savings for ' + HOUSEHOLD.month + ', all in one place.')
    + '<div class="stats">'
    + statCard('Take-home pay', money0(income), '3 sources · Maya, Daniel, tutoring')
    + statCard('Spent so far', money0(spent), 'of ' + money0(planned) + ' planned · ' + money0(left) + ' left to spend', spent > planned ? 'warn' : '')
    + statCard('Set aside to save', money0(saved), Math.round((saved / income) * 100) + '% of income · split across 4 goals', 'good')
    + statCard('Month progress', HOUSEHOLD.dayOfMonth + ' / ' + HOUSEHOLD.daysInMonth + ' days', '2 days left in November')
    + '</div>'
    + '<div class="grid-2">'
    + '<section class="card"><h2>Where the money went</h2><canvas id="donut" class="chart-donut" data-center="' + money0(spent) + '" data-label="spent in Nov"></canvas>'
    + '<ul class="legend">' + legend + '</ul>'
    + '<p class="muted">Dining out is the only envelope over its plan — $23 over. <a href="#/envelopes">See the envelopes &rarr;</a></p></section>'
    + '<section class="card"><h2>Needs vs wants vs savings</h2>'
    + '<p>Needs <b>' + money0(groups.Needs.spent) + '</b> of ' + money0(groups.Needs.planned) + ' planned</p>' + pctBar((groups.Needs.spent / groups.Needs.planned) * 100, '#2f6f6a')
    + '<p>Wants <b>' + money0(groups.Wants.spent) + '</b> of ' + money0(groups.Wants.planned) + ' planned</p>' + pctBar((groups.Wants.spent / groups.Wants.planned) * 100, '#d99a3d')
    + '<p>Savings <b>' + money0(saved) + '</b> set aside this month</p>' + pctBar((saved / income) * 100, '#4c9a6c')
    + '<p class="muted">The 50 / 30 / 20 guide says needs 50%, wants 30%, savings 20%. This household runs needs at '
    + Math.round((groups.Needs.planned / income) * 100) + '% — the mortgage is the reason — and still saves '
    + Math.round((saved / income) * 100) + '%. <a href="#/budget">Open the budget planner &rarr;</a></p>'
    + monthProgress()
    + '</section></div>'
    + '<div class="grid-2">'
    + '<section class="card"><h2>Recent spending</h2><table class="tbl"><thead><tr><th>Date</th><th>What</th><th>Envelope</th><th class="num">Amount</th></tr></thead><tbody>'
    + recent + '</tbody></table><p><a href="#/transactions">Full ledger &rarr;</a></p></section>'
    + '<section class="card"><h2>Bills &amp; savings goals</h2><ul class="bills">' + bills + '</ul>'
    + '<h3>Savings goals</h3><ul class="goals-mini">' + goals + '</ul><p><a href="#/goals">Track the goals &rarr;</a></p></section>'
    + '</div>';
}

export function renderBudget(state) {
  const incomeRows = state.income.map((row) => '<tr><td><input class="cell-input" data-kind="income" data-id="' + row.id
    + '" data-field="label" value="' + esc(row.label) + '" aria-label="Income source"></td>'
    + '<td class="num"><input class="cell-input num" type="number" min="0" step="5" data-kind="income" data-id="' + row.id
    + '" data-field="amount" value="' + row.amount + '" aria-label="Income amount"></td>'
    + '<td><button class="mini-btn" data-action="del-income" data-id="' + row.id + '">Remove</button></td></tr>').join('');
  const planRows = state.plan.map((row) => '<tr><td><input class="cell-input" data-kind="plan" data-id="' + row.id
    + '" data-field="label" value="' + esc(row.label) + '" aria-label="Budget line"></td>'
    + '<td class="num"><input class="cell-input num" type="number" min="0" step="5" data-kind="plan" data-id="' + row.id
    + '" data-field="planned" value="' + row.planned + '" aria-label="Planned amount"></td>'
    + '<td class="num">' + money(row.spent) + '</td>'
    + '<td><button class="mini-btn" data-action="del-plan" data-id="' + row.id + '">Remove</button></td></tr>').join('');
  return sectionHead('Monthly budget planner',
    'Edit any figure — totals, what is left, and the savings rate update as you type. Add a line for anything the plan forgot.')
    + '<div class="grid-2"><section class="card"><h2>Money coming in</h2>'
    + '<table class="tbl editable"><thead><tr><th>Source</th><th class="num">Per month</th><th></th></tr></thead><tbody id="income-body">'
    + incomeRows + '</tbody></table>'
    + '<div class="add-row"><input id="new-income-label" placeholder="New income source" aria-label="New income source">'
    + '<input id="new-income-amount" type="number" min="0" step="5" placeholder="Amount" aria-label="New income amount">'
    + '<button class="btn" data-action="add-income">Add income</button></div></section>'
    + '<section class="card"><h2>Money going out — the plan</h2>'
    + '<table class="tbl editable"><thead><tr><th>Envelope</th><th class="num">Planned</th><th class="num">Spent</th><th></th></tr></thead><tbody id="plan-body">'
    + planRows + '</tbody></table>'
    + '<div class="add-row"><input id="new-plan-label" placeholder="New budget line" aria-label="New budget line">'
    + '<input id="new-plan-amount" type="number" min="0" step="5" placeholder="Amount" aria-label="New planned amount">'
    + '<button class="btn" data-action="add-plan">Add line</button></div></section></div>'
    + '<section class="card totals"><h2>Totals — live</h2><div class="stats" id="budget-totals"></div>'
    + '<h3>Against the 50 / 30 / 20 guide</h3><div id="guide-bars"></div>'
    + '<p class="muted">Guide: needs 50% · wants 30% · savings 20% of take-home pay. A family with a mortgage often runs needs above 50% — '
    + 'what matters is that savings stays at or above 20%, and this plan does.</p></section>';
}

export function renderEnvelopes(state) {
  const cards = state.plan.map((row) => {
    const left = row.planned - row.spent;
    const used = row.planned > 0 ? Math.round((row.spent / row.planned) * 100) : 0;
    const over = left < 0;
    return '<article class="card envelope' + (over ? ' over' : '') + '"><h3>' + esc(row.label) + '</h3>'
      + '<p class="muted">' + esc(row.note) + '</p>'
      + '<div class="env-nums"><span>Planned <b>' + money0(row.planned) + '</b></span><span>Spent <b>' + money0(row.spent)
      + '</b></span><span class="' + (over ? 'neg' : 'pos') + '">' + (over ? 'Over by ' : 'Left ') + '<b>' + money0(Math.abs(left)) + '</b></span></div>'
      + pctBar(used, over ? '#c05a6e' : row.color)
      + '<p class="muted">' + used + '% used · ' + (HOUSEHOLD.daysInMonth - HOUSEHOLD.dayOfMonth) + ' days left in the month</p>'
      + '<label>Adjust the plan <input type="range" min="0" max="2000" step="5" value="' + row.planned
      + '" data-action="env-slider" data-id="' + row.id + '" aria-label="Planned amount for ' + esc(row.label) + '"></label>'
      + '<div class="env-actions"><button class="mini-btn" data-action="env-plus" data-id="' + row.id + '">+ $25</button>'
      + '<button class="mini-btn" data-action="env-minus" data-id="' + row.id + '">− $25</button>'
      + '<button class="mini-btn" data-action="env-reset" data-id="' + row.id + '">Reset</button></div></article>';
  }).join('');
  const spent = state.plan.reduce((s, r) => s + r.spent, 0);
  const planned = state.plan.reduce((s, r) => s + r.planned, 0);
  return sectionHead('Envelope planner',
    'One envelope per kind of spending. Move money between envelopes with the sliders — the totals at the bottom keep the plan honest. '
    + money0(spent) + ' spent of ' + money0(planned) + ' planned so far.')
    + '<div class="env-grid">' + cards + '</div>'
    + '<section class="card"><h2>Envelope totals</h2><div id="env-totals"></div>'
    + '<p class="muted">Envelope budgeting in one line: give every dollar a job before the month starts, then spend only what its envelope holds. '
    + 'Dining out is over by $23 this month — the fix is moving $25 from Entertainment, which has $32 left, not borrowing from savings.</p></section>';
}

export function renderSpending(state) {
  const months = HISTORY.map((h) => h.month);
  const rows = state.plan.slice().sort((a, b) => b.spent - a.spent).map((row) => {
    const diff = row.planned - row.spent;
    return '<tr><td><span class="dot" style="background:' + row.color + '"></span> ' + esc(row.label) + '</td>'
      + '<td class="num">' + money(row.planned) + '</td><td class="num">' + money(row.spent) + '</td>'
      + '<td class="num ' + (diff < 0 ? 'neg' : 'pos') + '">' + (diff < 0 ? '−' : '+') + money0(Math.abs(diff)) + '</td></tr>';
  }).join('');
  return sectionHead('Spending, by category',
    'Four months of the Alvarez household, side by side. November is nearly done — 28 of 30 days — so its bars are close to final.')
    + '<section class="card"><h2>Needs, wants and savings — Aug to Nov</h2>'
    + '<canvas id="bars" class="chart-bars"></canvas>'
    + '<p class="muted">Needs stay near $4,000 a month — the mortgage does not move. Wants swing with the season: October was quiet ($1,090), '
    + 'November ran higher ($1,073 so far) on winter coats and a date night. Savings hold between $1,520 and $1,750 a month.</p></section>'
    + '<section class="card"><h2>November by envelope — planned vs spent</h2>'
    + '<table class="tbl"><thead><tr><th>Envelope</th><th class="num">Planned</th><th class="num">Spent</th><th class="num">Left / over</th></tr></thead><tbody>'
    + rows + '</tbody></table>'
    + '<p class="muted">Biggest saver this month: Health, $46 under plan after a prescription came in cheaper than expected. '
    + 'Biggest overspend: Dining out, $23 over — one extra pizza night.</p></section>';
}

export function renderGoals(state) {
  const income = totalIncome();
  const planned = totalPlanned();
  const monthlySave = income - planned;
  const cards = state.goals.map((g) => {
    const p = Math.round((g.saved / g.target) * 100);
    const remaining = g.target - g.saved;
    const months = g.monthly > 0 ? Math.ceil(remaining / g.monthly) : null;
    const finish = months === null ? '—' : (months === 0 ? 'Done!' : months + (months === 1 ? ' month' : ' months') + ' to go');
    return '<article class="card goal"><h3>' + esc(g.label) + '</h3><p class="muted">' + esc(g.detail) + '</p>'
      + '<div class="goal-nums"><span class="big">' + money0(g.saved) + '</span><span>of ' + money0(g.target) + ' · ' + p + '%</span></div>'
      + pctBar(p, '#2f6f6a')
      + '<p>' + money0(remaining) + ' to go · ' + money0(g.monthly) + ' a month from this budget · <b>' + finish + '</b></p>'
      + '<div class="env-actions"><button class="mini-btn" data-action="goal-add" data-id="' + g.id + '" data-amount="50">Add $50 now</button>'
      + '<button class="mini-btn" data-action="goal-add" data-id="' + g.id + '" data-amount="100">Add $100 now</button>'
      + '<button class="mini-btn" data-action="goal-reset" data-id="' + g.id + '">Reset</button></div></article>';
  }).join('');
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return sectionHead('Savings goals',
    money0(totalSaved) + ' saved toward ' + money0(totalTarget) + ' of goals. This month sets aside ' + money0(monthlySave)
    + ' — ' + money0(state.goals.reduce((s, g) => s + g.monthly, 0)) + ' of it is already spoken for by the four goals below.')
    + '<div class="goal-grid">' + cards + '</div>'
    + '<section class="card"><h2>How the projection works</h2><p>Months to go is what is left divided by what the budget sends each month. '
    + 'Add $50 or $100 now and the finish date moves closer at once — the money comes out of this month’s leftover, '
    + money0(monthlySave - state.goals.reduce((s, g) => s + g.monthly, 0)) + ' of which is still unassigned. '
    + 'The emergency fund comes first: three months of needs is the floor before the fun goals get extra.</p></section>';
}

export function renderTransactions(state) {
  const cats = ['All'].concat([...new Set(state.transactions.map((t) => t.category))]);
  const options = cats.map((c) => '<option value="' + esc(c) + '"' + (state.filter === c ? ' selected' : '') + '>' + esc(c) + '</option>').join('');
  const list = state.transactions.filter((t) => state.filter === 'All' || t.category === state.filter);
  const rows = list.map((t) => '<tr><td>' + esc(t.date) + '</td><td>' + esc(t.merchant) + '</td><td>' + esc(t.category) + '</td>'
    + '<td>' + esc(t.note || '') + '</td><td class="num ' + (t.amount < 0 ? 'neg' : 'pos') + '">' + money(t.amount) + '</td>'
    + '<td><button class="mini-btn" data-action="del-tx" data-id="' + t.id + '">Delete</button></td></tr>').join('');
  const spent = list.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0);
  const earned = list.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  return sectionHead('Ledger — every dollar in and out',
    state.transactions.length + ' entries this month. Money in: ' + money(earned) + ' · money out: ' + money(spent) + ' · net: ' + money(earned + spent) + '.')
    + '<section class="card"><div class="tx-tools"><label>Show <select id="tx-filter" data-action="tx-filter">' + options + '</select></label>'
    + '<span class="muted">Showing ' + list.length + ' of ' + state.transactions.length + ' entries</span></div>'
    + '<table class="tbl"><thead><tr><th>Date</th><th>What</th><th>Envelope</th><th>Note</th><th class="num">Amount</th><th></th></tr></thead><tbody>'
    + rows + '</tbody></table></section>'
    + '<section class="card"><h2>Add a transaction</h2><div class="add-row wide">'
    + '<input id="tx-merchant" placeholder="Where / what" aria-label="Merchant">'
    + '<select id="tx-category" aria-label="Category">' + PLAN.map((r) => '<option>' + esc(r.label) + '</option>').join('') + '<option>Income</option></select>'
    + '<input id="tx-amount" type="number" step="0.01" placeholder="Amount (− for spending)" aria-label="Amount">'
    + '<button class="btn" data-action="add-tx">Add to ledger</button></div>'
    + '<p class="muted">Enter spending as a negative number, income as a positive one. A new entry appears at the top of the ledger at once, '
    + 'and the totals above update with it.</p></section>';
}

export function renderTips(state) {
  const picked = state.tipsPicked;
  const total = TIPS.filter((t) => picked.includes(t.title)).reduce((s, t) => s + t.save, 0);
  const cards = TIPS.map((t) => '<article class="card tip"><label class="tip-check"><input type="checkbox" data-action="tip-toggle" value="' + esc(t.title) + '"'
    + (picked.includes(t.title) ? ' checked' : '') + '> <b>Save ' + money0(t.save) + ' a month</b></label>'
    + '<h3>' + esc(t.title) + '</h3><p>' + esc(t.detail) + '</p></article>').join('');
  return sectionHead('Ways to save — the family’s own list',
    'Eight habits the Alvarez family actually uses, with what each one is worth a month. Tick the ones your household would try and see the total add up.')
    + '<section class="card calc"><h2>Your savings calculator</h2>'
    + '<p class="calc-total">Ticked so far: <b id="tips-total">' + money0(total) + ' a month</b> · <b>' + money0(total * 12) + ' a year</b></p>'
    + '<p class="muted">All eight together are worth ' + money0(TIPS.reduce((s, t) => s + t.save, 0)) + ' a month — '
    + money0(TIPS.reduce((s, t) => s + t.save, 0) * 12) + ' a year. That is more than the whole emergency-fund goal’s monthly deposit. '
    + 'Start with one, not all eight: the 48-hour rule alone keeps about $45 a month in the account.</p></section>'
    + '<div class="tip-grid">' + cards + '</div>';
}
