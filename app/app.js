// HomeLedger app — routing, state and every control on the site.
// app.js is the only file that touches the page: it picks a renderer from
// pages.js for the current hash route, draws the charts from charts.js, and
// answers every button, slider and input on the site. State lives in memory
// and in localStorage, so a family's edits survive a reload.

import { HOUSEHOLD, INCOME, PLAN, HISTORY, GOALS, TRANSACTIONS, TIPS, GUIDE, money, money0 } from './data.js';
import { drawDonut, drawBars } from './charts.js';
import { renderDashboard, renderBudget, renderEnvelopes, renderSpending, renderGoals, renderTransactions, renderTips } from './pages.js';

const STORE_KEY = 'homeledger-nov-2026';
const ROUTES = {
  '': renderDashboard,
  budget: renderBudget,
  envelopes: renderEnvelopes,
  spending: renderSpending,
  goals: renderGoals,
  transactions: renderTransactions,
  tips: renderTips,
};

function freshState() {
  return {
    income: INCOME.map((row) => ({ ...row })),
    plan: PLAN.map((row) => ({ ...row })),
    goals: GOALS.map((row) => ({ ...row })),
    transactions: TRANSACTIONS.map((row, i) => ({ ...row, id: 'tx-' + i })),
    tipsPicked: ['Meal-plan before the weekly shop', 'The 48-hour rule for non-essentials'],
    filter: 'All',
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return freshState();
    const saved = JSON.parse(raw);
    const base = freshState();
    // Only take back fields we know, so a stale or edited store cannot break the page.
    if (Array.isArray(saved.income) && saved.income.length) base.income = saved.income;
    if (Array.isArray(saved.plan) && saved.plan.length) base.plan = saved.plan;
    if (Array.isArray(saved.goals) && saved.goals.length) base.goals = saved.goals;
    if (Array.isArray(saved.transactions) && saved.transactions.length) base.transactions = saved.transactions;
    if (Array.isArray(saved.tipsPicked)) base.tipsPicked = saved.tipsPicked;
    return base;
  } catch {
    return freshState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full store: the site still works for this visit.
  }
}

let state = loadState();

const pageEl = document.getElementById('page');
const navEl = document.getElementById('nav');

function route() {
  const hash = (location.hash || '#/').replace(/^#\//, '');
  return ROUTES[hash] ? hash : '';
}

function moneyNum(n) {
  return (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function render() {
  const name = route();
  pageEl.innerHTML = ROUTES[name](state);
  navEl.querySelectorAll('a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#/' + name);
  });
  if (name === '') drawDashboardCharts();
  if (name === 'spending') drawSpendingChart();
  if (name === 'budget') fillBudgetTotals();
  if (name === 'envelopes') fillEnvelopeTotals();
  window.scrollTo(0, 0);
}

function drawDashboardCharts() {
  const canvas = document.getElementById('donut');
  if (!canvas) return;
  const slices = state.plan.map((row) => ({ value: row.spent, color: row.color }));
  const spent = state.plan.reduce((s, r) => s + r.spent, 0);
  drawDonut(canvas, slices, 'spent in Nov', money0(spent));
}

function drawSpendingChart() {
  const canvas = document.getElementById('bars');
  if (!canvas) return;
  const months = HISTORY.map((h) => h.month);
  drawBars(canvas, months, [
    { label: 'Needs', values: HISTORY.map((h) => h.needs) },
    { label: 'Wants', values: HISTORY.map((h) => h.wants) },
    { label: 'Saved', values: HISTORY.map((h) => h.saved) },
  ], ['#2f6f6a', '#d99a3d', '#4c9a6c']);
}

function fillBudgetTotals() {
  const host = document.getElementById('budget-totals');
  const guide = document.getElementById('guide-bars');
  if (!host) return;
  const income = state.income.reduce((s, r) => s + r.amount, 0);
  const planned = state.plan.reduce((s, r) => s + r.planned, 0);
  const spent = state.plan.reduce((s, r) => s + r.spent, 0);
  const left = income - planned;
  const rate = income > 0 ? Math.round((left / income) * 100) : 0;
  host.innerHTML = '<div class="card stat"><div class="stat-label">Take-home pay</div><div class="stat-value">' + money0(income)
    + '</div><div class="stat-sub">per month</div></div>'
    + '<div class="card stat"><div class="stat-label">Planned spending</div><div class="stat-value">' + money0(planned)
    + '</div><div class="stat-sub">' + money0(spent) + ' already spent</div></div>'
    + '<div class="card stat ' + (left < 0 ? 'warn' : 'good') + '"><div class="stat-label">Left to save</div><div class="stat-value">' + money0(left)
    + '</div><div class="stat-sub">' + rate + '% of income · ' + (left < 0 ? 'over budget — trim a line above' : 'on track') + '</div></div>';
  const needs = state.plan.filter((r) => r.group === 'Needs').reduce((s, r) => s + r.planned, 0);
  const wants = state.plan.filter((r) => r.group === 'Wants').reduce((s, r) => s + r.planned, 0);
  const bar = (label, value, target, color) => '<p>' + label + ' <b>' + Math.round((value / income) * 100)
    + '%</b> of pay · guide ' + target + '%</p><div class="bar"><div class="bar-fill" style="width:'
    + Math.min(100, (value / income) * 100).toFixed(1) + '%;background:' + color + '"></div></div>';
  guide.innerHTML = bar('Needs', needs, GUIDE.needs, '#2f6f6a')
    + bar('Wants', wants, GUIDE.wants, '#d99a3d')
    + bar('Savings', Math.max(0, left), GUIDE.savings, '#4c9a6c');
}

function fillEnvelopeTotals() {
  const host = document.getElementById('env-totals');
  if (!host) return;
  const planned = state.plan.reduce((s, r) => s + r.planned, 0);
  const spent = state.plan.reduce((s, r) => s + r.spent, 0);
  const over = state.plan.filter((r) => r.spent > r.planned);
  host.innerHTML = '<p>Planned across all envelopes: <b>' + money0(planned) + '</b> · spent: <b>' + money0(spent)
    + '</b> · left in the envelopes: <b>' + money0(planned - spent) + '</b></p>'
    + (over.length ? '<p class="neg">Over plan: ' + over.map((r) => r.label + ' (+' + money0(r.spent - r.planned) + ')').join(', ') + '.</p>'
      : '<p class="pos">No envelope is over its plan.</p>');
}

function uid(prefix) {
  return prefix + '-' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
}

// Every control on the site answers here: inputs edit the numbers in place,
// buttons add, remove and move money, and each change saves and re-renders.
pageEl.addEventListener('input', (event) => {
  const el = event.target;
  if (el.matches('.cell-input')) {
    const kind = el.dataset.kind;
    const list = kind === 'income' ? state.income : state.plan;
    const row = list.find((r) => r.id === el.dataset.id);
    if (!row) return;
    if (el.dataset.field === 'amount' || el.dataset.field === 'planned') {
      row[el.dataset.field] = Math.max(0, Number(el.value) || 0);
    } else {
      row[el.dataset.field] = el.value;
    }
    saveState();
    fillBudgetTotals();
    return;
  }
  if (el.matches('[data-action="env-slider"]')) {
    const row = state.plan.find((r) => r.id === el.dataset.id);
    if (!row) return;
    row.planned = Number(el.value) || 0;
    saveState();
    // Update just the numbers on this card, so the slider does not jump.
    const card = el.closest('.envelope');
    if (card) {
      const nums = card.querySelector('.env-nums').children;
      nums[0].innerHTML = 'Planned <b>' + money0(row.planned) + '</b>';
      const left = row.planned - row.spent;
      nums[2].className = left < 0 ? 'neg' : 'pos';
      nums[2].innerHTML = (left < 0 ? 'Over by ' : 'Left ') + '<b>' + money0(Math.abs(left)) + '</b>';
      card.querySelector('.bar-fill').style.width = Math.min(100, (row.spent / Math.max(1, row.planned)) * 100) + '%';
    }
    fillEnvelopeTotals();
  }
});

pageEl.addEventListener('change', (event) => {
  const el = event.target;
  if (el.matches('[data-action="tip-toggle"]')) {
    const title = el.value;
    state.tipsPicked = el.checked
      ? [...new Set([...state.tipsPicked, title])]
      : state.tipsPicked.filter((t) => t !== title);
    saveState();
    const total = TIPS.filter((t) => state.tipsPicked.includes(t.title)).reduce((s, t) => s + t.save, 0);
    const host = document.getElementById('tips-total');
    if (host) host.textContent = money0(total) + ' a month';
    const calc = host && host.closest('.calc-total');
    if (calc) calc.innerHTML = 'Ticked so far: <b id="tips-total">' + money0(total) + ' a month</b> · <b>' + money0(total * 12) + ' a year</b>';
    return;
  }
  if (el.id === 'tx-filter') {
    state.filter = el.value;
    render();
  }
});

pageEl.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;
  if (action === 'del-income') {
    state.income = state.income.filter((r) => r.id !== id);
  } else if (action === 'del-plan') {
    state.plan = state.plan.filter((r) => r.id !== id);
  } else if (action === 'add-income') {
    const label = document.getElementById('new-income-label').value.trim();
    const amount = Number(document.getElementById('new-income-amount').value) || 0;
    if (!label) { document.getElementById('new-income-label').focus(); return; }
    state.income.push({ id: uid('inc'), label, amount, kind: 'extra' });
  } else if (action === 'add-plan') {
    const label = document.getElementById('new-plan-label').value.trim();
    const amount = Number(document.getElementById('new-plan-amount').value) || 0;
    if (!label) { document.getElementById('new-plan-label').focus(); return; }
    state.plan.push({ id: uid('plan'), label, note: 'Added by the family', planned: amount, spent: 0, group: 'Wants', color: '#6b7f8f' });
  } else if (action === 'env-plus' || action === 'env-minus') {
    const row = state.plan.find((r) => r.id === id);
    if (!row) return;
    row.planned = Math.max(0, row.planned + (action === 'env-plus' ? 25 : -25));
  } else if (action === 'env-reset') {
    const original = PLAN.find((r) => r.id === id);
    const row = state.plan.find((r) => r.id === id);
    if (original && row) row.planned = original.planned;
  } else if (action === 'goal-add') {
    const goal = state.goals.find((g) => g.id === id);
    if (!goal) return;
    goal.saved = Math.min(goal.target, goal.saved + Number(btn.dataset.amount));
  } else if (action === 'goal-reset') {
    const original = GOALS.find((g) => g.id === id);
    const goal = state.goals.find((g) => g.id === id);
    if (original && goal) goal.saved = original.saved;
  } else if (action === 'del-tx') {
    state.transactions = state.transactions.filter((t) => t.id !== id);
  } else if (action === 'add-tx') {
    const merchant = document.getElementById('tx-merchant').value.trim();
    const amount = Number(document.getElementById('tx-amount').value);
    if (!merchant || !amount) { document.getElementById('tx-merchant').focus(); return; }
    state.transactions.unshift({
      id: uid('tx'),
      date: 'Nov ' + HOUSEHOLD.dayOfMonth,
      merchant,
      category: document.getElementById('tx-category').value,
      amount,
      note: 'Added by the family',
    });
  } else {
    return;
  }
  saveState();
  render();
});

window.addEventListener('hashchange', render);
document.getElementById('reset-data').addEventListener('click', () => {
  try { localStorage.removeItem(STORE_KEY); } catch { /* keep going */ }
  state = freshState();
  render();
});

render();
