const express = require('express');
const app = express();
app.use(express.json({ limit: '20mb' }));
const KEY = 'TAZEJ-2026-MANSHAH';
let reports = [];
let catalog = { items: [], last: 0 };
let xfers = [];
let policies = {};
let backups = {};
let lastId = 0;
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type, X-Key');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});
function check(req, res, next) {
  if (req.headers['x-key'] !== KEY) return res.status(403).json({ error: 'key' });
  next();
}
app.get('/api/ping', check, (req, res) => {
  res.json({ ok: true, role: 'main', name: 'الرئيسي' });
});
app.post('/api/push', check, (req, res) => {
  lastId++;
  reports.push({ id: lastId, d: req.body });
  res.json({ ok: true });
});
app.get('/api/pull', check, (req, res) => {
  const after = Number(req.query.after || 0);
  const list = reports.filter(r => r.id > after);
  res.json({ reports: list, last: lastId });
});
app.post('/api/catalog', check, (req, res) => {
  (req.body.items || []).forEach(it => {
    const i = catalog.items.findIndex(x => x.n === it.n || (it.bc && x.bc === it.bc));
    if (i >= 0) catalog.items[i] = it; else catalog.items.push(it);
  });
  catalog.last = Date.now();
  res.json({ ok: true });
});
app.get('/api/catalog', check, (req, res) => {
  res.json({ items: catalog.items, last: catalog.last });
});
app.post('/api/xfer/push', check, (req, res) => {
  (req.body.items || []).forEach(it => {
    const i = xfers.findIndex(x => x.id === it.id);
    if (i >= 0) xfers[i] = it; else xfers.push(it);
  });
  res.json({ ok: true });
});
app.get('/api/xfer', check, (req, res) => {
  res.json({ items: xfers, last: Date.now() });
});
app.post('/api/policy', check, (req, res) => {
  policies[req.body.target || '*'] = req.body.policy;
  res.json({ ok: true });
});
app.get('/api/policy', check, (req, res) => {
  res.json({ policy: null, v: 0 });
});
app.get('/api/stocks', check, (req, res) => {
  res.json({ stocks: {} });
});
app.post('/api/backup', check, (req, res) => {
  const name = req.body.data?.set?.bn || 'مكان';
  backups[name] = backups[name] || {};
  backups[name][req.body.date] = req.body.data;
  res.json({ ok: true });
});
app.get('/api/backups', check, (req, res) => {
  const list = Object.keys(backups).map(name => ({
    name,
    dates: Object.keys(backups[name])
  }));
  res.json({ list });
});
app.get('/api/backup', check, (req, res) => {
  res.json(backups[req.query.name]?.[req.query.date] || {});
});
app.get('/', (req, res) => res.send('TAZEJ SYNC OK'));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('running ' + PORT));
module.exports = app;
