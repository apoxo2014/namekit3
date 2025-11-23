# Data Model: LLM Name Generator

**Feature**: 001-llm-name-generator  
**Date**: 2025-11-19  
**Purpose**: Define data structures and relationships for name generation application

## Entity-Relationship Overview

```
┌─────────────────┐       ┌──────────────────┐       ┌─────────────────┐
│  NameCriteria   │──────>│ GenerationRequest│<──────│  GeneratedName  │
└─────────────────┘  1:N  └──────────────────┘  1:N  └─────────────────┘
                                                              │
                                                             1:N
                                                              │
                                                              ▼
                                                       ┌─────────────┐
                                                       │ NameMeaning │
                                                       └─────────────┘
```

## Entities

### 1. NameCriteria

**Purpose**: User-provided parameters for name generation

**Attributes**:
- `gender`: String - "male", "female", or "neutral"
- `culture`: String - "chinese" (extensible for future cultures)
- `style`: String (Optional, P3) - "modern", "traditional", or null
- `strokeCountMin`: Integer (Optional, P3) - minimum total strokes, null if not specified
- `strokeCountMax`: Integer (Optional, P3) - maximum total strokes, null if not specified
- `excludedCharacters`: String[] (Optional, P3) - array of Chinese characters to avoid
- `tonePattern`: String (Optional, P3) - "varied", "ascending", "descending", or null

**Validation Rules**:
- `gender` must be one of: ["male", "female", "neutral"]
- `culture` must be "chinese" in MVP (P1)
- `strokeCountMin` must be >= 1 if specified
- `strokeCountMax` must be >= strokeCountMin if specified
- `excludedCharacters` must be valid Chinese characters

**Usage Context**:
- P1: Only `gender` and `culture` required
- P2: No additional criteria
- P3: Advanced filters (`style`, `strokeCountMin`, `strokeCountMax`, `excludedCharacters`, `tonePattern`)

**JSON Example**:
```json
{
  "gender": "male",
  "culture": "chinese",
  "style": "modern",
  "strokeCountMin": 13,
  "strokeCountMax": 15,
  "excludedCharacters": ["死", "凶"],
  "tonePattern": "varied"
}
```

---

### 2. GenerationRequest

**Purpose**: Record of a single name generation invocation

**Attributes**:
- `id`: String (UUID) - unique identifier for this request
- `timestamp`: DateTime (ISO 8601) - when request was made
- `criteria`: NameCriteria - embedded criteria object
- `status`: String - "pending", "completed", "failed"
- `errorMessage`: String (Optional) - error details if status is "failed"
- `llmProvider`: String - "openai", "anthropic", etc.
- `llmModel`: String - specific model used (e.g., "gpt-4", "claude-3")
- `promptText`: String - actual prompt sent to LLM
- `responseTime`: Integer - milliseconds taken to complete

**Relationships**:
- Has many GeneratedName (1:N)

**Usage Context**:
- Created when user clicks "Generate" button
- Updated to "completed" when LLM returns results
- Updated to "failed" if LLM service errors
- Persisted for analytics and potential retry logic

**SQLite Schema**:
```sql
CREATE TABLE generation_requests (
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

CREATE INDEX idx_generation_requests_timestamp ON generation_requests(timestamp);
CREATE INDEX idx_generation_requests_status ON generation_requests(status);
```

---

### 3. GeneratedName

**Purpose**: A single AI-generated name suggestion

**Attributes**:
- `id`: String (UUID) - unique identifier
- `requestId`: String (Foreign Key) - references GenerationRequest.id
- `nativeScript`: String - Chinese characters (e.g., "张伟")
- `romanization`: String - Pinyin with tone marks (e.g., "Zhāng Wěi")
- `romanizationPlain`: String - Pinyin without tone marks (e.g., "Zhang Wei")
- `gender`: String - "male", "female", or "neutral" (derived from criteria)
- `isFiltered`: Boolean - true if flagged by content filter
- `filterReason`: String (Optional) - why it was filtered
- `displayOrder`: Integer - position in result list (1-10)

**Relationships**:
- Belongs to GenerationRequest (N:1)
- Has many NameMeaning (1:N) - one per character

**Validation Rules**:
- `nativeScript` must be 2-3 Chinese characters (typical Chinese names)
- `romanization` must match character count of nativeScript
- `displayOrder` must be between 1 and 10

**SQLite Schema**:
```sql
CREATE TABLE generated_names (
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

CREATE INDEX idx_generated_names_request ON generated_names(request_id);
CREATE INDEX idx_generated_names_filter ON generated_names(is_filtered);
```

---

### 4. NameMeaning (P2 Feature)

**Purpose**: Detailed explanation of name components

**Attributes**:
- `id`: String (UUID) - unique identifier
- `nameId`: String (Foreign Key) - references GeneratedName.id
- `character`: String - single Chinese character
- `position`: Integer - position in name (1 = surname, 2-3 = given name)
- `meaningChinese`: String - character meaning in Chinese
- `meaningEnglish`: String - character meaning in English
- `culturalConnotations`: String - cultural significance and associations
- `traditionalAssociations`: String - historical/traditional context
- `strokeCount`: Integer - number of strokes in character
- `tone`: Integer - pinyin tone (1-4, or 5 for neutral)

**Relationships**:
- Belongs to GeneratedName (N:1)

**Usage Context**:
- Only populated for P2 (Name Meaning & Context) feature
- Displayed when user clicks on a name
- Supports language switching (Chinese/English)

**SQLite Schema**:
```sql
CREATE TABLE name_meanings (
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

CREATE INDEX idx_name_meanings_name ON name_meanings(name_id);
CREATE INDEX idx_name_meanings_character ON name_meanings(character);
```

---

## Database Initialization

**Schema Version**: 1.0.0

**Initial Setup Script**:
```sql
-- Schema metadata
CREATE TABLE schema_version (
  version TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL
);

INSERT INTO schema_version (version, applied_at) VALUES ('1.0.0', datetime('now'));

-- Main tables (DDL from above)
-- generation_requests
-- generated_names
-- name_meanings (P2)

-- Indexes for performance
-- (Included in table definitions above)
```

---

## Data Flow

### P1: Basic Name Generation Flow

1. **User Input** → Create `NameCriteria` object
2. **Submit** → Create `GenerationRequest` with status="pending"
3. **LLM Call** → Send prompt, receive names
4. **Parse Response** → Create `GeneratedName` records (5-10)
5. **Display** → Show names with romanization
6. **Update Request** → Set status="completed", record response_time

### P2: Name Meaning Flow

1. **User Clicks Name** → Fetch `NameMeaning` records for nameId
2. **If not exists** → Call LLM for detailed meanings
3. **Parse & Store** → Create `NameMeaning` records for each character
4. **Display** → Show meanings in selected language

### P3: Advanced Filtering Flow

1. **User Input** → Create `NameCriteria` with advanced filters
2. **LLM Prompt** → Include filters in prompt engineering
3. **Post-Filter** → Validate results match criteria (stroke count, excluded chars)
4. **Re-generate if needed** → Call LLM again if insufficient matches

---

## Storage Considerations

### IndexedDB Persistence

**Strategy**: Store SQLite database blob in IndexedDB

**Key**: `"name-generator-db"`

**Update Frequency**: After each successful generation request

**Implementation**:
```javascript
// Save database to IndexedDB
function persistDatabase(db) {
  const data = db.export();
  const blob = new Blob([data]);
  return saveToIndexedDB('name-generator-db', blob);
}

// Load database from IndexedDB
async function loadDatabase() {
  const blob = await loadFromIndexedDB('name-generator-db');
  if (blob) {
    const buffer = await blob.arrayBuffer();
    return new SQL.Database(new Uint8Array(buffer));
  }
  return new SQL.Database(); // New database
}
```

### Data Retention

- **Generation Requests**: Keep last 100 requests (delete older)
- **Generated Names**: Cascade delete with requests
- **Name Meanings**: Cascade delete with names
- **Estimated Size**: ~10KB per request × 100 = ~1MB total

---

## Migration Strategy

**Version**: 1.0.0 (Initial)

**Future Migrations**:
- If new cultures added: Add validation for new culture values
- If new attributes added: ALTER TABLE statements
- Migration tracking via `schema_version` table

**Migration Script Template**:
```sql
-- Check current version
SELECT version FROM schema_version ORDER BY applied_at DESC LIMIT 1;

-- Apply migration if needed
-- ALTER TABLE ... ADD COLUMN ...

-- Update version
INSERT INTO schema_version (version, applied_at) VALUES ('1.1.0', datetime('now'));
```

---

## Summary

**Total Entities**: 4 (NameCriteria, GenerationRequest, GeneratedName, NameMeaning)

**Relationships**:
- GenerationRequest 1:N GeneratedName
- GeneratedName 1:N NameMeaning

**Storage**: SQLite (via sql.js) persisted in IndexedDB

**Schema Version**: 1.0.0

**Next**: Define API contracts for LLM integration
