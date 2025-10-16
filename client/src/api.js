const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001/api';

async function http(path, opts = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.status !== 204 ? res.json() : null;
}

export const api = {
  health: () => http('/health'),
  summary: () => http('/summary'),
  funds: {
    list: () => http('/funds'),
    create: (data) => http('/funds', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => http(`/funds/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => http(`/funds/${id}`, { method: 'DELETE' }),
  },
  lps: {
    list: () => http('/lps'),
    create: (data) => http('/lps', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => http(`/lps/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => http(`/lps/${id}`, { method: 'DELETE' }),
    docs: {
      list: (lp_id) => http(`/lps/${encodeURIComponent(lp_id)}/documents`),
      add: (lp_id, payload) => http(`/lps/${encodeURIComponent(lp_id)}/documents`, { method: 'POST', body: JSON.stringify(payload) }),
      remove: (lp_id, docId) => http(`/lps/${encodeURIComponent(lp_id)}/documents/${encodeURIComponent(docId)}`, { method: 'DELETE' }),
    },
    contacts: {
      list: (lp_id) => http(`/lps/${encodeURIComponent(lp_id)}/contacts`),
      add: (lp_id, payload) => http(`/lps/${encodeURIComponent(lp_id)}/contacts`, { method: 'POST', body: JSON.stringify(payload) }),
      update: (lp_id, contactId, payload) => http(`/lps/${encodeURIComponent(lp_id)}/contacts/${encodeURIComponent(contactId)}`, { method: 'PUT', body: JSON.stringify(payload) }),
      remove: (lp_id, contactId) => http(`/lps/${encodeURIComponent(lp_id)}/contacts/${encodeURIComponent(contactId)}`, { method: 'DELETE' }),
    },
    banks: {
      list: (lp_id) => http(`/lps/${encodeURIComponent(lp_id)}/banks`),
      add: (lp_id, payload) => http(`/lps/${encodeURIComponent(lp_id)}/banks`, { method: 'POST', body: JSON.stringify(payload) }),
      update: (lp_id, bankId, payload) => http(`/lps/${encodeURIComponent(lp_id)}/banks/${encodeURIComponent(bankId)}`, { method: 'PUT', body: JSON.stringify(payload) }),
      remove: (lp_id, bankId) => http(`/lps/${encodeURIComponent(lp_id)}/banks/${encodeURIComponent(bankId)}`, { method: 'DELETE' }),
    },
    terms: {
      list: (lp_id) => http(`/lps/${encodeURIComponent(lp_id)}/terms`),
      add: (lp_id, payload) => http(`/lps/${encodeURIComponent(lp_id)}/terms`, { method: 'POST', body: JSON.stringify(payload) }),
      update: (lp_id, termId, payload) => http(`/lps/${encodeURIComponent(lp_id)}/terms/${encodeURIComponent(termId)}`, { method: 'PUT', body: JSON.stringify(payload) }),
      remove: (lp_id, termId) => http(`/lps/${encodeURIComponent(lp_id)}/terms/${encodeURIComponent(termId)}`, { method: 'DELETE' }),
    },
    kyc: {
      list: (lp_id) => http(`/lps/${encodeURIComponent(lp_id)}/kyc`),
      add: (lp_id, payload) => http(`/lps/${encodeURIComponent(lp_id)}/kyc`, { method: 'POST', body: JSON.stringify(payload) }),
      update: (lp_id, kycId, payload) => http(`/lps/${encodeURIComponent(lp_id)}/kyc/${encodeURIComponent(kycId)}`, { method: 'PUT', body: JSON.stringify(payload) }),
      remove: (lp_id, kycId) => http(`/lps/${encodeURIComponent(lp_id)}/kyc/${encodeURIComponent(kycId)}`, { method: 'DELETE' }),
    }
  },
  deals: {
    list: () => http('/deals'),
    create: (data) => http('/deals', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => http(`/deals/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => http(`/deals/${id}`, { method: 'DELETE' }),
  },
  valuations: {
    list: () => http('/valuations'),
    create: (data) => http('/valuations', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => http(`/valuations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => http(`/valuations/${id}`, { method: 'DELETE' }),
  },
  calls: {
    list: () => http('/capital-calls'),
    create: (data) => http('/capital-calls', { method: 'POST', body: JSON.stringify(data) }),
    remove: (id) => http(`/capital-calls/${id}`, { method: 'DELETE' }),
    allocs: {
      list: (id) => http(`/capital-calls/${id}/allocations`),
      generate: (id) => http(`/capital-calls/${id}/allocations/generate`, { method: 'POST' }),
      clear: (id) => http(`/capital-calls/${id}/allocations`, { method: 'DELETE' }),
      publish: (id) => http(`/capital-calls/${id}/allocations/publish`, { method: 'POST' }),
      unpublish: (id) => http(`/capital-calls/${id}/allocations/unpublish`, { method: 'POST' }),
    }
  },
  dists: {
    list: () => http('/distributions'),
    create: (data) => http('/distributions', { method: 'POST', body: JSON.stringify(data) }),
    remove: (id) => http(`/distributions/${id}`, { method: 'DELETE' }),
    allocs: {
      list: (id) => http(`/distributions/${id}/allocations`),
      generate: (id) => http(`/distributions/${id}/allocations/generate`, { method: 'POST' }),
      clear: (id) => http(`/distributions/${id}/allocations`, { method: 'DELETE' }),
      publish: (id) => http(`/distributions/${id}/allocations/publish`, { method: 'POST' }),
      unpublish: (id) => http(`/distributions/${id}/allocations/unpublish`, { method: 'POST' }),
    }
  },
  lpCommit: {
    list: (lp_id) => http(`/lp-commitments?lp_id=${encodeURIComponent(lp_id)}`),
    upsert: (lp_id, fund_id, amount) => http('/lp-commitments', { method: 'POST', body: JSON.stringify({ lp_id, fund_id, amount }) }),
    remove: (lp_id, fund_id) => http(`/lp-commitments?lp_id=${encodeURIComponent(lp_id)}&fund_id=${encodeURIComponent(fund_id)}`, { method: 'DELETE' }),
  },
  prefs: {
    get: (key) => http(`/prefs?key=${encodeURIComponent(key)}`),
    set: (key, value) => http('/prefs', { method: 'POST', body: JSON.stringify({ key, value }) }),
  }
};
