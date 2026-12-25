import { useEffect, useMemo, useState } from 'react';

const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Other'];
const STORAGE_KEY = 'expense-tracker-expenses';

const sampleExpenses = [
  { id: crypto.randomUUID(), title: 'Groceries', amount: 850, category: 'Food', date: new Date().toISOString().slice(0, 10) },
  { id: crypto.randomUUID(), title: 'Bus pass', amount: 300, category: 'Travel', date: new Date().toISOString().slice(0, 10) },
];

function loadExpenses() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : sampleExpenses;
  } catch {
    return sampleExpenses;
  }
}

const formatINR = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);

export default function App() {
  const [expenses, setExpenses] = useState(loadExpenses);
  const [filter, setFilter] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ title: '', amount: '', category: 'Food', date: new Date().toISOString().slice(0, 10) });
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses]);

  const visible = useMemo(
    () =>
      expenses
        .filter((e) => filter === 'All' || e.category === filter)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [expenses, filter]
  );

  const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const thisMonth = new Date().toISOString().slice(0, 7);
  const monthlyTotal = expenses
    .filter((e) => e.date.startsWith(thisMonth))
    .reduce((sum, e) => sum + Number(e.amount), 0);

  const byCategory = CATEGORIES.map((category) => ({
    category,
    amount: expenses.filter((e) => e.category === category).reduce((s, e) => s + Number(e.amount), 0),
  })).filter((row) => row.amount > 0);
  const maxCategory = Math.max(...byCategory.map((r) => r.amount), 1);

  function handleSubmit(event) {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!form.title.trim()) return setError('Please enter a title.');
    if (!amount || amount <= 0) return setError('Please enter a valid amount.');
    if (!form.date) return setError('Please choose a date.');
    setError('');

    if (editingId) {
      setExpenses((prev) => prev.map((e) => (e.id === editingId ? { ...e, ...form, title: form.title.trim(), amount } : e)));
      setEditingId(null);
    } else {
      setExpenses((prev) => [{ id: crypto.randomUUID(), ...form, title: form.title.trim(), amount }, ...prev]);
    }
    setForm({ title: '', amount: '', category: 'Food', date: new Date().toISOString().slice(0, 10) });
  }

  function startEdit(expense) {
    setEditingId(expense.id);
    setForm({ title: expense.title, amount: expense.amount, category: expense.category, date: expense.date });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function remove(id) {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    if (editingId === id) setEditingId(null);
  }

  return (
    <main className="app">
      <header className="hero">
        <h1>Expense Tracker</h1>
        <p>Track daily expenses by category, built with React.js.</p>
        <div className="stats">
          <div className="stat"><span>Total expenses</span><strong>{formatINR(total)}</strong></div>
          <div className="stat"><span>This month</span><strong>{formatINR(monthlyTotal)}</strong></div>
          <div className="stat"><span>Entries</span><strong>{expenses.length}</strong></div>
        </div>
      </header>

      <section className="card">
        <h2>{editingId ? 'Edit expense' : 'Add expense'}</h2>
        <form onSubmit={handleSubmit} className="form">
          <label>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Groceries" /></label>
          <label>Amount (₹)<input type="number" min="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="500" /></label>
          <label>Category
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>Date<input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
          <button type="submit">{editingId ? 'Save changes' : 'Add expense'}</button>
          {editingId && <button type="button" className="ghost" onClick={() => setEditingId(null)}>Cancel</button>}
        </form>
        {error && <p className="error">{error}</p>}
      </section>

      <section className="card">
        <h2>Spending by category</h2>
        {byCategory.length === 0 ? <p className="muted">No expenses yet.</p> : byCategory.map((row) => (
          <div className="bar-row" key={row.category}>
            <span className="bar-label">{row.category}</span>
            <div className="bar-track"><div className="bar-fill" style={{ width: `${(row.amount / maxCategory) * 100}%` }} /></div>
            <span className="bar-value">{formatINR(row.amount)}</span>
          </div>
        ))}
      </section>

      <section className="card">
        <div className="list-head">
          <h2>Expenses</h2>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by category">
            <option>All</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        {visible.length === 0 ? <p className="muted">No expenses in this category.</p> : (
          <ul className="list">
            {visible.map((expense) => (
              <li key={expense.id}>
                <div>
                  <strong>{expense.title}</strong>
                  <span className="muted"> {expense.category} · {expense.date}</span>
                </div>
                <div className="actions">
                  <strong>{formatINR(expense.amount)}</strong>
                  <button className="ghost" onClick={() => startEdit(expense)}>Edit</button>
                  <button className="danger" onClick={() => remove(expense.id)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer>Built by Balasubramani D · React.js · Data saved in your browser (localStorage)</footer>
    </main>
  );
}
