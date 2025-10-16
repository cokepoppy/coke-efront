import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { getPool } from './db.js';

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(cors({ origin: true }));
app.use(express.json());
app.use(morgan('dev'));

const pool = getPool();

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, status: 'healthy' });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// Funds CRUD
app.get('/api/funds', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM funds ORDER BY vintage DESC, id');
  res.json(rows);
});

app.post('/api/funds', async (req, res) => {
  const { id, name, currency, vintage, aum, undrawn, status } = req.body || {};
  if (!id || !name || !currency) return res.status(400).json({ error: 'id, name, currency required' });
  await pool.query(
    'INSERT INTO funds (id, name, currency, vintage, aum, undrawn, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [id, name, currency, vintage ?? null, aum ?? 0, undrawn ?? 0, status ?? null]
  );
  res.status(201).json({ ok: true });
});

app.put('/api/funds/:id', async (req, res) => {
  const { id } = req.params;
  const { name, currency, vintage, aum, undrawn, status } = req.body || {};
  await pool.query(
    'UPDATE funds SET name = ?, currency = ?, vintage = ?, aum = ?, undrawn = ?, status = ? WHERE id = ?',
    [name, currency, vintage ?? null, aum ?? 0, undrawn ?? 0, status ?? null, id]
  );
  res.json({ ok: true });
});

app.delete('/api/funds/:id', async (req, res) => {
  await pool.query('DELETE FROM funds WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

// Deals (Pipeline)
app.get('/api/deals', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM deals ORDER BY id DESC');
  res.json(rows);
});

app.post('/api/deals', async (req, res) => {
  const { id, company, stage, owner, sector, region, next_step } = req.body || {};
  if (!id || !company) return res.status(400).json({ error: 'id, company required' });
  await pool.query(
    'INSERT INTO deals (id, company, stage, owner, sector, region, next_step) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [id, company, stage ?? null, owner ?? null, sector ?? null, region ?? null, next_step ?? null]
  );
  res.status(201).json({ ok: true });
});

app.put('/api/deals/:id', async (req, res) => {
  const { id } = req.params;
  const { company, stage, owner, sector, region, next_step } = req.body || {};
  await pool.query(
    'UPDATE deals SET company = ?, stage = ?, owner = ?, sector = ?, region = ?, next_step = ? WHERE id = ?',
    [company, stage ?? null, owner ?? null, sector ?? null, region ?? null, next_step ?? null, id]
  );
  res.json({ ok: true });
});

app.delete('/api/deals/:id', async (req, res) => {
  await pool.query('DELETE FROM deals WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

// LPs
app.get('/api/lps', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM lps ORDER BY id');
  res.json(rows);
});

app.post('/api/lps', async (req, res) => {
  const { id, name, kyc, commitment, side_letter } = req.body || {};
  if (!id || !name) return res.status(400).json({ error: 'id, name required' });
  await pool.query(
    'INSERT INTO lps (id, name, kyc, commitment, side_letter) VALUES (?, ?, ?, ?, ?)',
    [id, name, kyc ?? null, commitment ?? 0, side_letter ? 1 : 0]
  );
  res.status(201).json({ ok: true });
});

app.put('/api/lps/:id', async (req, res) => {
  const { id } = req.params;
  const { name, kyc, commitment, side_letter } = req.body || {};
  await pool.query(
    'UPDATE lps SET name = ?, kyc = ?, commitment = ?, side_letter = ? WHERE id = ?',
    [name, kyc ?? null, commitment ?? 0, side_letter ? 1 : 0, id]
  );
  res.json({ ok: true });
});

app.delete('/api/lps/:id', async (req, res) => {
  await pool.query('DELETE FROM lps WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

// Valuations
app.get('/api/valuations', async (req, res) => {
  const [rows] = await pool.query(
    'SELECT v.*, d.company as deal_company FROM valuations v LEFT JOIN deals d ON d.id = v.deal_id ORDER BY as_of DESC, id DESC'
  );
  res.json(rows);
});

app.post('/api/valuations', async (req, res) => {
  const { id, deal_id, as_of, method, nav, prepared_by } = req.body || {};
  if (!id || !deal_id) return res.status(400).json({ error: 'id, deal_id required' });
  await pool.query(
    'INSERT INTO valuations (id, deal_id, as_of, method, nav, prepared_by) VALUES (?, ?, ?, ?, ?, ?)',
    [id, deal_id, as_of ?? null, method ?? null, nav ?? 0, prepared_by ?? null]
  );
  res.status(201).json({ ok: true });
});

app.put('/api/valuations/:id', async (req, res) => {
  const { id } = req.params;
  const { deal_id, as_of, method, nav, prepared_by } = req.body || {};
  await pool.query(
    'UPDATE valuations SET deal_id = ?, as_of = ?, method = ?, nav = ?, prepared_by = ? WHERE id = ?',
    [deal_id, as_of ?? null, method ?? null, nav ?? 0, prepared_by ?? null, id]
  );
  res.json({ ok: true });
});

app.delete('/api/valuations/:id', async (req, res) => {
  await pool.query('DELETE FROM valuations WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

// Capital Calls
app.get('/api/capital-calls', async (req, res) => {
  const [rows] = await pool.query(
    'SELECT c.*, f.name as fund_name FROM capital_calls c LEFT JOIN funds f ON f.id = c.fund_id ORDER BY CAST(c.id AS UNSIGNED) DESC'
  );
  res.json(rows);
});

app.post('/api/capital-calls', async (req, res) => {
  const { id, fund_id, call_date, total, status } = req.body || {};
  if (!id || !fund_id) return res.status(400).json({ error: 'id, fund_id required' });
  await pool.query(
    'INSERT INTO capital_calls (id, fund_id, call_date, total, status) VALUES (?, ?, ?, ?, ?)',
    [id, fund_id, call_date ?? null, total ?? 0, status ?? null]
  );
  res.status(201).json({ ok: true });
});

app.delete('/api/capital-calls/:id', async (req, res) => {
  await pool.query('DELETE FROM capital_calls WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

// Distributions
app.get('/api/distributions', async (req, res) => {
  const [rows] = await pool.query(
    'SELECT d.*, f.name as fund_name FROM distributions d LEFT JOIN funds f ON f.id = d.fund_id ORDER BY CAST(d.id AS UNSIGNED) DESC'
  );
  res.json(rows);
});

app.post('/api/distributions', async (req, res) => {
  const { id, fund_id, dist_type, total, status } = req.body || {};
  if (!id || !fund_id) return res.status(400).json({ error: 'id, fund_id required' });
  await pool.query(
    'INSERT INTO distributions (id, fund_id, dist_type, total, status) VALUES (?, ?, ?, ?, ?)',
    [id, fund_id, dist_type ?? null, total ?? 0, status ?? null]
  );
  res.status(201).json({ ok: true });
});

app.delete('/api/distributions/:id', async (req, res) => {
  await pool.query('DELETE FROM distributions WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

// LP Commitments
app.get('/api/lp-commitments', async (req, res) => {
  const lpId = req.query.lp_id;
  if (!lpId) return res.status(400).json({ error: 'lp_id required' });
  const [rows] = await pool.query('SELECT fund_id, amount FROM lp_commitments WHERE lp_id = ? ORDER BY fund_id', [lpId]);
  res.json(rows);
});

app.post('/api/lp-commitments', async (req, res) => {
  const { lp_id, fund_id, amount } = req.body || {};
  if (!lp_id || !fund_id) return res.status(400).json({ error: 'lp_id, fund_id required' });
  await pool.query(
    'INSERT INTO lp_commitments (lp_id, fund_id, amount) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE amount = VALUES(amount)',
    [lp_id, fund_id, Number(amount || 0)]
  );
  res.json({ ok: true });
});

app.delete('/api/lp-commitments', async (req, res) => {
  const { lp_id, fund_id } = req.query || {};
  if (!lp_id || !fund_id) return res.status(400).json({ error: 'lp_id, fund_id required' });
  await pool.query('DELETE FROM lp_commitments WHERE lp_id = ? AND fund_id = ?', [lp_id, fund_id]);
  res.json({ ok: true });
});

// Allocations for Capital Calls
app.get('/api/capital-calls/:id/allocations', async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query(
    'SELECT a.lp_id, l.name as lp_name, a.amount, a.status FROM lp_call_allocations a LEFT JOIN lps l ON l.id=a.lp_id WHERE a.call_id = ? ORDER BY a.lp_id',
    [id]
  );
  res.json(rows);
});

app.post('/api/capital-calls/:id/allocations/generate', async (req, res) => {
  const { id } = req.params;
  const [[call]] = await pool.query('SELECT * FROM capital_calls WHERE id = ?', [id]);
  if (!call) return res.status(404).json({ error: 'call not found' });
  const [commits] = await pool.query('SELECT lp_id, amount FROM lp_commitments WHERE fund_id = ?', [call.fund_id]);
  const totalCommit = commits.reduce((s, r) => s + Number(r.amount||0), 0);
  if (totalCommit <= 0) return res.status(400).json({ error: 'no commitments for fund' });
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('DELETE FROM lp_call_allocations WHERE call_id = ?', [id]);
    for (const r of commits) {
      const amt = Math.round(Number(call.total||0) * Number(r.amount||0) / totalCommit);
      await conn.query('INSERT INTO lp_call_allocations (call_id, lp_id, amount, status) VALUES (?, ?, ?, ?)', [id, r.lp_id, amt, 'Pending']);
    }
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally { conn.release() }
  res.json({ ok: true });
});

app.delete('/api/capital-calls/:id/allocations', async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM lp_call_allocations WHERE call_id = ?', [id]);
  res.json({ ok: true });
});

// Allocations for Distributions
app.get('/api/distributions/:id/allocations', async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query(
    'SELECT a.lp_id, l.name as lp_name, a.amount, a.status FROM lp_dist_allocations a LEFT JOIN lps l ON l.id=a.lp_id WHERE a.dist_id = ? ORDER BY a.lp_id',
    [id]
  );
  res.json(rows);
});

app.post('/api/distributions/:id/allocations/generate', async (req, res) => {
  const { id } = req.params;
  const [[dist]] = await pool.query('SELECT * FROM distributions WHERE id = ?', [id]);
  if (!dist) return res.status(404).json({ error: 'distribution not found' });
  const [commits] = await pool.query('SELECT lp_id, amount FROM lp_commitments WHERE fund_id = ?', [dist.fund_id]);
  const totalCommit = commits.reduce((s, r) => s + Number(r.amount||0), 0);
  if (totalCommit <= 0) return res.status(400).json({ error: 'no commitments for fund' });
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('DELETE FROM lp_dist_allocations WHERE dist_id = ?', [id]);
    for (const r of commits) {
      const amt = Math.round(Number(dist.total||0) * Number(r.amount||0) / totalCommit);
      await conn.query('INSERT INTO lp_dist_allocations (dist_id, lp_id, amount, status) VALUES (?, ?, ?, ?)', [id, r.lp_id, amt, 'Pending']);
    }
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally { conn.release() }
  res.json({ ok: true });
});

app.delete('/api/distributions/:id/allocations', async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM lp_dist_allocations WHERE dist_id = ?', [id]);
  res.json({ ok: true });
});

// Allocation publish/unpublish
app.post('/api/capital-calls/:id/allocations/publish', async (req, res) => {
  const { id } = req.params;
  await pool.query("UPDATE lp_call_allocations SET status='Posted' WHERE call_id = ?", [id]);
  res.json({ ok: true });
});

app.post('/api/capital-calls/:id/allocations/unpublish', async (req, res) => {
  const { id } = req.params;
  await pool.query("UPDATE lp_call_allocations SET status='Pending' WHERE call_id = ?", [id]);
  res.json({ ok: true });
});

app.post('/api/distributions/:id/allocations/publish', async (req, res) => {
  const { id } = req.params;
  await pool.query("UPDATE lp_dist_allocations SET status='Posted' WHERE dist_id = ?", [id]);
  res.json({ ok: true });
});

app.post('/api/distributions/:id/allocations/unpublish', async (req, res) => {
  const { id } = req.params;
  await pool.query("UPDATE lp_dist_allocations SET status='Pending' WHERE dist_id = ?", [id]);
  res.json({ ok: true });
});

// LP Documents
app.get('/api/lps/:id/documents', async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query('SELECT * FROM lp_documents WHERE lp_id = ? ORDER BY id DESC', [id]);
  res.json(rows);
});

app.post('/api/lps/:id/documents', async (req, res) => {
  const { id } = req.params;
  const { file_name, url } = req.body || {};
  if (!file_name) return res.status(400).json({ error: 'file_name required' });
  const [result] = await pool.query('INSERT INTO lp_documents (lp_id, file_name, url) VALUES (?, ?, ?)', [id, file_name, url ?? null]);
  res.json({ ok: true, id: result.insertId });
});

app.delete('/api/lps/:id/documents/:docId', async (req, res) => {
  const { id, docId } = req.params;
  await pool.query('DELETE FROM lp_documents WHERE lp_id = ? AND id = ?', [id, docId]);
  res.json({ ok: true });
});

// LP Contacts
app.get('/api/lps/:id/contacts', async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query('SELECT * FROM lp_contacts WHERE lp_id = ? ORDER BY id DESC', [id]);
  res.json(rows);
});

app.post('/api/lps/:id/contacts', async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, role, notes } = req.body || {};
  if (!name) return res.status(400).json({ error: 'name required' });
  const [result] = await pool.query(
    'INSERT INTO lp_contacts (lp_id, name, email, phone, role, notes) VALUES (?, ?, ?, ?, ?, ?)',
    [id, name, email ?? null, phone ?? null, role ?? null, notes ?? null]
  );
  res.json({ ok: true, id: result.insertId });
});

app.put('/api/lps/:id/contacts/:contactId', async (req, res) => {
  const { id, contactId } = req.params;
  const { name, email, phone, role, notes } = req.body || {};
  await pool.query(
    'UPDATE lp_contacts SET name=?, email=?, phone=?, role=?, notes=? WHERE lp_id=? AND id=?',
    [name, email ?? null, phone ?? null, role ?? null, notes ?? null, id, contactId]
  );
  res.json({ ok: true });
});

app.delete('/api/lps/:id/contacts/:contactId', async (req, res) => {
  const { id, contactId } = req.params;
  await pool.query('DELETE FROM lp_contacts WHERE lp_id = ? AND id = ?', [id, contactId]);
  res.json({ ok: true });
});

// Preferences
app.get('/api/prefs', async (req, res) => {
  const key = req.query.key;
  if (!key) return res.status(400).json({ error: 'key required' });
  const [[row]] = await pool.query('SELECT pref_value FROM preferences WHERE pref_key = ?', [key]);
  if (!row) return res.json(null);
  try { return res.json(JSON.parse(row.pref_value || 'null')); } catch(e) { return res.json(null) }
});

app.post('/api/prefs', async (req, res) => {
  const { key, value } = req.body || {};
  if (!key) return res.status(400).json({ error: 'key required' });
  await pool.query('INSERT INTO preferences (pref_key, pref_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE pref_value = VALUES(pref_value)', [key, JSON.stringify(value ?? null)]);
  res.json({ ok: true });
});

// LP bank accounts
app.get('/api/lps/:id/banks', async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query('SELECT * FROM lp_bank_accounts WHERE lp_id = ? ORDER BY id DESC', [id]);
  res.json(rows);
});

app.post('/api/lps/:id/banks', async (req, res) => {
  const { id } = req.params;
  const { bank_name, account_no, currency, swift, iban, beneficiary, notes } = req.body || {};
  const [r] = await pool.query(
    'INSERT INTO lp_bank_accounts (lp_id, bank_name, account_no, currency, swift, iban, beneficiary, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, bank_name ?? null, account_no ?? null, currency ?? null, swift ?? null, iban ?? null, beneficiary ?? null, notes ?? null]
  );
  res.json({ ok: true, id: r.insertId });
});

app.put('/api/lps/:id/banks/:bankId', async (req, res) => {
  const { id, bankId } = req.params;
  const { bank_name, account_no, currency, swift, iban, beneficiary, notes } = req.body || {};
  await pool.query(
    'UPDATE lp_bank_accounts SET bank_name=?, account_no=?, currency=?, swift=?, iban=?, beneficiary=?, notes=? WHERE lp_id=? AND id=?',
    [bank_name ?? null, account_no ?? null, currency ?? null, swift ?? null, iban ?? null, beneficiary ?? null, notes ?? null, id, bankId]
  );
  res.json({ ok: true });
});

app.delete('/api/lps/:id/banks/:bankId', async (req, res) => {
  const { id, bankId } = req.params;
  await pool.query('DELETE FROM lp_bank_accounts WHERE lp_id=? AND id=?', [id, bankId]);
  res.json({ ok: true });
});

// LP side letter terms
app.get('/api/lps/:id/terms', async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query('SELECT * FROM lp_sideletter_terms WHERE lp_id = ? ORDER BY id DESC', [id]);
  res.json(rows);
});

app.post('/api/lps/:id/terms', async (req, res) => {
  const { id } = req.params;
  const { term_key, term_value } = req.body || {};
  if (!term_key) return res.status(400).json({ error: 'term_key required' });
  const [r] = await pool.query('INSERT INTO lp_sideletter_terms (lp_id, term_key, term_value) VALUES (?, ?, ?)', [id, term_key, term_value ?? null]);
  res.json({ ok: true, id: r.insertId });
});

app.put('/api/lps/:id/terms/:termId', async (req, res) => {
  const { id, termId } = req.params;
  const { term_key, term_value } = req.body || {};
  await pool.query('UPDATE lp_sideletter_terms SET term_key=?, term_value=? WHERE lp_id=? AND id=?', [term_key ?? null, term_value ?? null, id, termId]);
  res.json({ ok: true });
});

app.delete('/api/lps/:id/terms/:termId', async (req, res) => {
  const { id, termId } = req.params;
  await pool.query('DELETE FROM lp_sideletter_terms WHERE lp_id=? AND id=?', [id, termId]);
  res.json({ ok: true });
});

// LP KYC checklist
app.get('/api/lps/:id/kyc', async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query('SELECT * FROM lp_kyc_checks WHERE lp_id = ? ORDER BY id DESC', [id]);
  res.json(rows);
});

app.post('/api/lps/:id/kyc', async (req, res) => {
  const { id } = req.params;
  const { item, status } = req.body || {};
  if (!item) return res.status(400).json({ error: 'item required' });
  const [r] = await pool.query('INSERT INTO lp_kyc_checks (lp_id, item, status) VALUES (?, ?, ?)', [id, item, status ?? 'Pending']);
  res.json({ ok: true, id: r.insertId });
});

app.put('/api/lps/:id/kyc/:kycId', async (req, res) => {
  const { id, kycId } = req.params;
  const { item, status } = req.body || {};
  await pool.query('UPDATE lp_kyc_checks SET item=?, status=? WHERE lp_id=? AND id=?', [item ?? null, status ?? 'Pending', id, kycId]);
  res.json({ ok: true });
});

app.delete('/api/lps/:id/kyc/:kycId', async (req, res) => {
  const { id, kycId } = req.params;
  await pool.query('DELETE FROM lp_kyc_checks WHERE lp_id=? AND id=?', [id, kycId]);
  res.json({ ok: true });
});
// LP Commitments
app.get('/api/lp-commitments', async (req, res) => {
  const lpId = req.query.lp_id;
  if (!lpId) return res.status(400).json({ error: 'lp_id required' });
  const [rows] = await pool.query('SELECT fund_id, amount FROM lp_commitments WHERE lp_id = ? ORDER BY fund_id', [lpId]);
  res.json(rows);
});

app.post('/api/lp-commitments', async (req, res) => {
  const { lp_id, fund_id, amount } = req.body || {};
  if (!lp_id || !fund_id) return res.status(400).json({ error: 'lp_id, fund_id required' });
  await pool.query(
    'INSERT INTO lp_commitments (lp_id, fund_id, amount) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE amount = VALUES(amount)',
    [lp_id, fund_id, Number(amount || 0)]
  );
  res.json({ ok: true });
});

app.delete('/api/lp-commitments', async (req, res) => {
  const { lp_id, fund_id } = req.query || {};
  if (!lp_id || !fund_id) return res.status(400).json({ error: 'lp_id, fund_id required' });
  await pool.query('DELETE FROM lp_commitments WHERE lp_id = ? AND fund_id = ?', [lp_id, fund_id]);
  res.json({ ok: true });
});

// Summary - mimic dashboard aggregates
app.get('/api/summary', async (req, res) => {
  const [[{ total_aum }]] = await pool.query('SELECT COALESCE(SUM(aum),0) AS total_aum FROM funds');
  const [[{ total_undrawn }]] = await pool.query('SELECT COALESCE(SUM(undrawn),0) AS total_undrawn FROM funds');
  const [[{ lp_commitment }]] = await pool.query('SELECT COALESCE(SUM(commitment),0) AS lp_commitment FROM lps');
  const [[{ deals_count }]] = await pool.query('SELECT COUNT(*) AS deals_count FROM deals');
  res.json({ total_aum, total_undrawn, lp_commitment, deals_count });
});

app.listen(port, () => {
  console.log(`API server listening on :${port}`);
});
