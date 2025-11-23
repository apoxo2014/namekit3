# Quickstart Guide: LLM Name Generator

**Feature**: 001-llm-name-generator  
**Date**: 2025-11-19  
**For**: Developers implementing this feature

## Prerequisites

- **Node.js**: v18+ (for npm and Vite)
- **Browser**: Chrome 90+, Firefox 88+, Safari 14+, or Edge 90+
- **LLM API Key**: OpenAI API key or Anthropic API key
- **Text Editor**: VS Code recommended

## Quick Start (5 minutes)

### 1. Clone and Setup

```bash
# Navigate to repository root
cd namekit3

# Install dependencies
npm install

# Create .env file
cat > .env << EOF
VITE_LLM_PROVIDER=openai
VITE_OPENAI_API_KEY=your-api-key-here
VITE_LLM_MODEL=gpt-4
EOF

# Start development server
npm run dev
```

### 2. Verify Setup

1. Open browser to `http://localhost:5173`
2. Enter criteria: Gender "male", Culture "Chinese"
3. Click "Generate Names"
4. Verify 5-10 names appear within 5 seconds

---

## Project Structure

```
namekit3/
├── src/
│   ├── main.js                 # App entry point
│   ├── services/
│   │   ├── NameGeneratorService.js   # P1: Core name generation
│   │   ├── NameMeaningService.js     # P2: Meaning explanations
│   │   ├── DatabaseService.js        # SQLite operations
│   │   └── LLMService.js             # External LLM API integration
│   ├── ui/
│   │   ├── NameInputForm.js          # P1: Criteria input form
│   │   ├── NameDisplayList.js        # P1: Name results display
│   │   └── NameDetailModal.js        # P2: Meaning details modal
│   ├── utils/
│   │   ├── validation.js             # Input validation
│   │   ├── filters.js                # Content filtering
│   │   └── pinyin.js                 # Pinyin romanization
│   └── db/
│       ├── schema.sql                # Database schema
│       └── migrations.js             # Schema versioning
├── public/
│   ├── sql-wasm.wasm                 # SQLite WebAssembly binary
│   └── index.html                    # Main HTML template
├── tests/
│   ├── unit/
│   │   ├── services/                 # Service unit tests
│   │   └── utils/                    # Utility unit tests
│   └── integration/
│       └── name-generation.test.js   # E2E test
├── vite.config.js                    # Vite configuration
├── package.json                      # Dependencies
└── .env                              # Environment variables (git-ignored)
```

---

## Dependencies

### Core Dependencies

```json
{
  "dependencies": {
    "sql.js": "^1.10.2",           // SQLite in WebAssembly
    "pinyin-pro": "^3.19.4"        // Chinese → Pinyin conversion
  },
  "devDependencies": {
    "vite": "^5.0.0",              // Build tool and dev server
    "vitest": "^1.0.0"             // Testing framework
  }
}
```

### Installation

```bash
npm install sql.js pinyin-pro
npm install -D vite vitest
```

---

## Configuration

### vite.config.js

```javascript
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    open: true
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  },
  optimizeDeps: {
    include: ['sql.js', 'pinyin-pro']
  },
  test: {
    environment: 'jsdom',
    globals: true
  }
});
```

### Environment Variables

**Required**:
- `VITE_LLM_PROVIDER`: "openai" or "anthropic"
- `VITE_OPENAI_API_KEY`: Your OpenAI API key (if using OpenAI)
- `VITE_ANTHROPIC_API_KEY`: Your Anthropic API key (if using Anthropic)
- `VITE_LLM_MODEL`: Model name (e.g., "gpt-4", "claude-3-opus-20240229")

**Optional**:
- `VITE_LLM_TIMEOUT`: Timeout in ms (default: 8000)
- `VITE_MAX_RETRIES`: Max retry attempts (default: 1)

---

## Development Workflow

### Phase 1: P1 Implementation (Basic Name Generation)

**Goal**: Minimum viable product - generate names with simple criteria

**Steps**:
1. Setup project structure
2. Implement `DatabaseService` (SQLite initialization)
3. Implement `LLMService` (API integration)
4. Implement `NameGeneratorService` (orchestration)
5. Implement `NameInputForm` (UI)
6. Implement `NameDisplayList` (UI)
7. Wire components in `main.js`
8. Test end-to-end flow

**Acceptance**: User can generate 5-10 Chinese names with gender/culture criteria in <5s

---

### Phase 2: P2 Implementation (Name Meanings)

**Goal**: Add educational context to names

**Steps**:
1. Extend `DatabaseService` (add name_meanings table)
2. Implement `NameMeaningService`
3. Implement `NameDetailModal` (UI)
4. Add click handler to name list items
5. Implement language switching
6. Test meaning retrieval and display

**Acceptance**: User can click name to see character meanings in Chinese/English

---

### Phase 3: P3 Implementation (Advanced Filters)

**Goal**: Power-user customization options

**Steps**:
1. Extend `NameInputForm` (add advanced filter fields)
2. Update `NameGeneratorService` (include filters in prompt)
3. Implement post-generation validation
4. Add filter UI toggle (collapse/expand)
5. Test all filter combinations

**Acceptance**: User can filter by stroke count, exclude characters, set tone patterns

---

## Common Tasks

### Run Development Server

```bash
npm run dev
# Opens http://localhost:5173
```

### Build for Production

```bash
npm run build
# Output in dist/
```

### Run Tests

```bash
# All tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

### Lint Code

```bash
# Setup ESLint
npm install -D eslint
npx eslint src/
```

---

## Testing Strategy

### Unit Tests (Vitest)

**Location**: `tests/unit/`

**Example**: Test name validation

```javascript
// tests/unit/utils/validation.test.js
import { describe, it, expect } from 'vitest';
import { validateCriteria } from '../../../src/utils/validation.js';

describe('validateCriteria', () => {
  it('accepts valid P1 criteria', () => {
    const criteria = { gender: 'male', culture: 'chinese' };
    expect(validateCriteria(criteria)).toEqual({ valid: true });
  });

  it('rejects invalid gender', () => {
    const criteria = { gender: 'alien', culture: 'chinese' };
    const result = validateCriteria(criteria);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('gender');
  });
});
```

### Integration Tests

**Location**: `tests/integration/`

**Example**: Test name generation flow

```javascript
// tests/integration/name-generation.test.js
import { describe, it, expect, beforeEach } from 'vitest';
import { NameGeneratorService } from '../../src/services/NameGeneratorService.js';

describe('Name Generation Flow (P1)', () => {
  let service;

  beforeEach(() => {
    service = new NameGeneratorService({
      llmProvider: 'mock', // Use mock for testing
      database: createMockDatabase()
    });
  });

  it('generates 5-10 names from criteria', async () => {
    const criteria = { gender: 'female', culture: 'chinese' };
    const result = await service.generateNames(criteria);

    expect(result.names).toHaveLength.greaterThanOrEqual(5);
    expect(result.names).toHaveLength.lessThanOrEqual(10);
    expect(result.names[0]).toHaveProperty('nativeScript');
    expect(result.names[0]).toHaveProperty('romanization');
  });
});
```

---

## Database Management

### Initialize Database

```javascript
// In src/services/DatabaseService.js
import initSqlJs from 'sql.js';

async function initializeDatabase() {
  const SQL = await initSqlJs({
    locateFile: file => `/sql-wasm.wasm`
  });
  
  const db = new SQL.Database();
  
  // Run schema
  const schema = await fetch('/db/schema.sql').then(r => r.text());
  db.run(schema);
  
  return db;
}
```

### View Database Contents (Dev Tools)

```javascript
// In browser console
const service = window.app.dbService; // Expose in dev mode
const results = service.query('SELECT * FROM generation_requests LIMIT 10');
console.table(results);
```

---

## Debugging

### Enable Debug Logging

```javascript
// In src/main.js
if (import.meta.env.DEV) {
  window.DEBUG = true;
  window.app = {
    dbService: /* instance */,
    llmService: /* instance */,
    // ... other services
  };
}
```

### LLM API Debugging

```javascript
// In src/services/LLMService.js
async callLLM(prompt) {
  if (window.DEBUG) {
    console.log('[LLM Request]', { prompt, model: this.model });
  }
  
  const response = await fetch(/* ... */);
  
  if (window.DEBUG) {
    console.log('[LLM Response]', await response.clone().json());
  }
  
  return response;
}
```

---

## Performance Optimization

### Code Splitting (P2/P3)

```javascript
// In src/main.js
async function loadNameMeaningFeature() {
  const { NameMeaningService } = await import('./services/NameMeaningService.js');
  const { NameDetailModal } = await import('./ui/NameDetailModal.js');
  return { NameMeaningService, NameDetailModal };
}

// Load only when user clicks a name (P2)
nameList.addEventListener('name-selected', async (event) => {
  const { NameMeaningService, NameDetailModal } = await loadNameMeaningFeature();
  // ... use services
});
```

### Caching LLM Responses

```javascript
// In src/services/NameGeneratorService.js
const responseCache = new Map();

async function generateNames(criteria) {
  const cacheKey = JSON.stringify(criteria);
  if (responseCache.has(cacheKey)) {
    return responseCache.get(cacheKey);
  }
  
  const result = await this.llmService.generate(criteria);
  responseCache.set(cacheKey, result);
  return result;
}
```

---

## Deployment

### Build and Deploy

```bash
# Build production bundle
npm run build

# Deploy to static hosting (e.g., Netlify, Vercel, GitHub Pages)
# Upload dist/ folder
```

### Environment Variables in Production

- Set `VITE_*` variables in hosting platform
- Or use `.env.production` file
- Ensure API keys are never committed to git

---

## Troubleshooting

### Issue: SQLite WASM not loading

**Solution**: Ensure `sql-wasm.wasm` is in `public/` folder and accessible at `/sql-wasm.wasm`

### Issue: LLM timeout

**Solution**: Increase `VITE_LLM_TIMEOUT` or check network/API status

### Issue: Chinese characters not displaying

**Solution**: Verify `<meta charset="UTF-8">` in HTML and use web-safe Chinese fonts

### Issue: IndexedDB quota exceeded

**Solution**: Implement cleanup of old generation requests (keep last 100)

---

## Next Steps

✅ **Quickstart Complete** - Ready for `/speckit.tasks` to break down into tasks

**Commands**:
- `/speckit.tasks` - Generate task breakdown for implementation
- `/speckit.checklist` - Create custom checklists for specific areas

**Documentation**: See `research.md`, `data-model.md`, and `contracts/api-contracts.md` for detailed design
