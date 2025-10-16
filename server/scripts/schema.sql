CREATE TABLE IF NOT EXISTS funds (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  currency VARCHAR(10) NOT NULL,
  vintage INT,
  aum BIGINT,
  undrawn BIGINT,
  status VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS deals (
  id VARCHAR(50) PRIMARY KEY,
  company VARCHAR(255) NOT NULL,
  stage VARCHAR(50),
  owner VARCHAR(50),
  sector VARCHAR(50),
  region VARCHAR(50),
  next_step VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS lps (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  kyc VARCHAR(50),
  commitment BIGINT,
  side_letter TINYINT(1)
);

CREATE TABLE IF NOT EXISTS valuations (
  id VARCHAR(50) PRIMARY KEY,
  deal_id VARCHAR(50),
  as_of DATE,
  method VARCHAR(50),
  nav BIGINT,
  prepared_by VARCHAR(50),
  CONSTRAINT fk_valuations_deal FOREIGN KEY (deal_id) REFERENCES deals(id) ON DELETE SET NULL
);

-- Capital Calls
CREATE TABLE IF NOT EXISTS capital_calls (
  id VARCHAR(50) PRIMARY KEY,
  fund_id VARCHAR(50),
  call_date DATE,
  total BIGINT,
  status VARCHAR(50),
  CONSTRAINT fk_calls_fund FOREIGN KEY (fund_id) REFERENCES funds(id) ON DELETE SET NULL
);

-- Distributions
CREATE TABLE IF NOT EXISTS distributions (
  id VARCHAR(50) PRIMARY KEY,
  fund_id VARCHAR(50),
  dist_type VARCHAR(50),
  total BIGINT,
  status VARCHAR(50),
  CONSTRAINT fk_distributions_fund FOREIGN KEY (fund_id) REFERENCES funds(id) ON DELETE SET NULL
);

-- LP Commitments (LP x Fund allocations)
CREATE TABLE IF NOT EXISTS lp_commitments (
  lp_id VARCHAR(50) NOT NULL,
  fund_id VARCHAR(50) NOT NULL,
  amount BIGINT NOT NULL,
  PRIMARY KEY (lp_id, fund_id),
  CONSTRAINT fk_commit_lp FOREIGN KEY (lp_id) REFERENCES lps(id) ON DELETE CASCADE,
  CONSTRAINT fk_commit_fund FOREIGN KEY (fund_id) REFERENCES funds(id) ON DELETE CASCADE
);

-- LP allocations for Capital Calls
CREATE TABLE IF NOT EXISTS lp_call_allocations (
  call_id VARCHAR(50) NOT NULL,
  lp_id VARCHAR(50) NOT NULL,
  amount BIGINT NOT NULL,
  status VARCHAR(50) DEFAULT 'Pending',
  PRIMARY KEY (call_id, lp_id),
  CONSTRAINT fk_call_alloc_call FOREIGN KEY (call_id) REFERENCES capital_calls(id) ON DELETE CASCADE,
  CONSTRAINT fk_call_alloc_lp FOREIGN KEY (lp_id) REFERENCES lps(id) ON DELETE CASCADE
);

-- LP allocations for Distributions
CREATE TABLE IF NOT EXISTS lp_dist_allocations (
  dist_id VARCHAR(50) NOT NULL,
  lp_id VARCHAR(50) NOT NULL,
  amount BIGINT NOT NULL,
  status VARCHAR(50) DEFAULT 'Pending',
  PRIMARY KEY (dist_id, lp_id),
  CONSTRAINT fk_dist_alloc_dist FOREIGN KEY (dist_id) REFERENCES distributions(id) ON DELETE CASCADE,
  CONSTRAINT fk_dist_alloc_lp FOREIGN KEY (lp_id) REFERENCES lps(id) ON DELETE CASCADE
);

-- LP Documents (metadata)
CREATE TABLE IF NOT EXISTS lp_documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lp_id VARCHAR(50) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_lp_docs_lp FOREIGN KEY (lp_id) REFERENCES lps(id) ON DELETE CASCADE
);

-- LP Contacts
CREATE TABLE IF NOT EXISTS lp_contacts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lp_id VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  role VARCHAR(100),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_lp_contacts_lp FOREIGN KEY (lp_id) REFERENCES lps(id) ON DELETE CASCADE
);

-- Preferences (simple key/value JSON)
CREATE TABLE IF NOT EXISTS preferences (
  pref_key VARCHAR(255) PRIMARY KEY,
  pref_value TEXT
);

-- LP bank accounts
CREATE TABLE IF NOT EXISTS lp_bank_accounts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lp_id VARCHAR(50) NOT NULL,
  bank_name VARCHAR(255),
  account_no VARCHAR(255),
  currency VARCHAR(10),
  swift VARCHAR(50),
  iban VARCHAR(50),
  beneficiary VARCHAR(255),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_lp_banks_lp FOREIGN KEY (lp_id) REFERENCES lps(id) ON DELETE CASCADE
);

-- LP side letter terms (key/value)
CREATE TABLE IF NOT EXISTS lp_sideletter_terms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lp_id VARCHAR(50) NOT NULL,
  term_key VARCHAR(255) NOT NULL,
  term_value TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_lp_terms_lp FOREIGN KEY (lp_id) REFERENCES lps(id) ON DELETE CASCADE
);

-- LP KYC checklist
CREATE TABLE IF NOT EXISTS lp_kyc_checks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lp_id VARCHAR(50) NOT NULL,
  item VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'Pending',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_lp_kyc_lp FOREIGN KEY (lp_id) REFERENCES lps(id) ON DELETE CASCADE
);
