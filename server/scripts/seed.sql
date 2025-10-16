INSERT IGNORE INTO funds (id, name, currency, vintage, aum, undrawn, status) VALUES
 ('F-2022-1', 'CM Sec PE Fund I', 'USD', 2022, 300000000, 120000000, 'Active'),
 ('F-2024-1', 'Growth Opportunities II', 'CNY', 2024, 2100000000, 800000000, 'Fundraising');

INSERT IGNORE INTO deals (id, company, stage, owner, sector, region, next_step) VALUES
 ('D-0192', 'Alpha Robotics', 'DD', 'Ivy', 'Robotics', 'CN', 'Site visit 10/21'),
 ('D-0203', 'Neptune SaaS', 'IC', 'Leo', 'Software', 'US', 'IC pack finalize'),
 ('D-0210', 'Cedar Biotech', 'LOI', 'Ming', 'Healthcare', 'CN', 'LOI countersign');

INSERT IGNORE INTO lps (id, name, kyc, commitment, side_letter) VALUES
 ('LP-001', 'Phoenix Insurance', 'Approved', 80000000, 1),
 ('LP-002', 'EverSpring University Endowment', 'Pending', 25000000, 0),
 ('LP-003', 'Harbor Family Office', 'Approved', 10000000, 0);

INSERT IGNORE INTO valuations (id, deal_id, as_of, method, nav, prepared_by) VALUES
 ('V-0008', 'D-0192', '2025-09-30', 'Market', 51200000, 'Ivy'),
 ('V-0009', 'D-0203', '2025-09-30', 'DCF', 73400000, 'Leo');

-- Capital Calls (sample)
INSERT IGNORE INTO capital_calls (id, fund_id, call_date, total, status) VALUES
  ('101', 'F-2022-1', '2025-10-12', 6500000, 'Draft'),
  ('102', 'F-2022-1', '2025-09-15', 4200000, 'Posted'),
  ('103', 'F-2022-1', '2025-08-10', 3100000, 'Posted');

-- Distributions (sample)
INSERT IGNORE INTO distributions (id, fund_id, dist_type, total, status) VALUES
  ('201', 'F-2024-1', 'Return', 4200000, 'Posted'),
  ('202', 'F-2024-1', 'Carry', 2100000, 'Posted');

-- LP Commitments (sample)
INSERT IGNORE INTO lp_commitments (lp_id, fund_id, amount) VALUES
  ('LP-001', 'F-2022-1', 50000000),
  ('LP-001', 'F-2024-1', 30000000),
  ('LP-003', 'F-2022-1', 10000000);

-- LP documents (sample)
INSERT INTO lp_documents (lp_id, file_name, url) VALUES
  ('LP-001', 'Subscription Agreement.pdf', 'https://example.com/doc/subscription_agreement.pdf');

-- LP contacts (sample)
INSERT INTO lp_contacts (lp_id, name, email, phone, role, notes) VALUES
  ('LP-001', 'Alice Chen', 'alice@example.com', '+1-555-0101', 'Primary', 'Prefers email'),
  ('LP-001', 'Bob Lee', 'bob@example.com', '+1-555-0102', 'Finance', 'CC in statements');

-- LP bank accounts (sample)
INSERT INTO lp_bank_accounts (lp_id, bank_name, account_no, currency, swift, iban, beneficiary)
VALUES ('LP-001', 'ABC Bank', '****1234', 'USD', 'ABCUS33', 'US00ABC123', 'Phoenix Insurance');

-- LP side letter terms (sample)
INSERT INTO lp_sideletter_terms (lp_id, term_key, term_value)
VALUES ('LP-001', 'Fee Discount', '50 bps'), ('LP-001', 'Reporting Cycle', 'Monthly');

-- LP KYC checklist (sample)
INSERT INTO lp_kyc_checks (lp_id, item, status) VALUES
  ('LP-001', 'Passport/Registration', 'Approved'),
  ('LP-001', 'AML Screening', 'Pending');
