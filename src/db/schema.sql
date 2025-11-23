-- Schema Version 1.0.0
CREATE TABLE IF NOT EXISTS schema_version (
  version TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL
);

INSERT OR IGNORE INTO schema_version (version, applied_at) 
VALUES ('1.0.0', datetime('now'));

-- Generation Requests Table
CREATE TABLE IF NOT EXISTS generation_requests (
  id TEXT PRIMARY KEY,
  timestamp TEXT NOT NULL,
  criteria_json TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('pending', 'completed', 'failed')),
  error_message TEXT,
  llm_provider TEXT NOT NULL,
  llm_model TEXT NOT NULL,
  prompt_text TEXT NOT NULL,
  response_time_ms INTEGER
);

CREATE INDEX IF NOT EXISTS idx_generation_requests_timestamp 
ON generation_requests(timestamp);

CREATE INDEX IF NOT EXISTS idx_generation_requests_status 
ON generation_requests(status);

-- Generated Names Table
CREATE TABLE IF NOT EXISTS generated_names (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL,
  native_script TEXT NOT NULL,
  romanization TEXT NOT NULL,
  romanization_plain TEXT NOT NULL,
  gender TEXT NOT NULL,
  is_filtered INTEGER NOT NULL DEFAULT 0,
  filter_reason TEXT,
  display_order INTEGER NOT NULL,
  FOREIGN KEY (request_id) REFERENCES generation_requests(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_generated_names_request 
ON generated_names(request_id);

CREATE INDEX IF NOT EXISTS idx_generated_names_filter 
ON generated_names(is_filtered);

-- Name Meanings Table (P2 Feature)
CREATE TABLE IF NOT EXISTS name_meanings (
  id TEXT PRIMARY KEY,
  name_id TEXT NOT NULL,
  character TEXT NOT NULL,
  position INTEGER NOT NULL,
  meaning_chinese TEXT NOT NULL,
  meaning_english TEXT NOT NULL,
  cultural_connotations TEXT,
  traditional_associations TEXT,
  stroke_count INTEGER,
  tone INTEGER CHECK(tone BETWEEN 1 AND 5),
  FOREIGN KEY (name_id) REFERENCES generated_names(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_name_meanings_name 
ON name_meanings(name_id);

CREATE INDEX IF NOT EXISTS idx_name_meanings_character 
ON name_meanings(character);
