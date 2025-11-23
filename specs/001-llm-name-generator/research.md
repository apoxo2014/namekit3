# Research: LLM Name Generator Technical Stack

**Feature**: 001-llm-name-generator  
**Date**: 2025-11-19  
**Purpose**: Research technical decisions for Vite + Vanilla JS + SQLite web application

## Phase 0: Research & Architecture Decisions

### 1. Vite Build Tool

**Decision**: Use Vite 5.x as build tool and dev server

**Rationale**:
- Lightning-fast HMR (Hot Module Replacement) for development
- Native ES modules support - no bundler needed in dev
- Optimized production builds with Rollup
- Minimal configuration required
- Perfect for vanilla JS projects (no framework lock-in)
- Built-in TypeScript support if needed later
- Plugin ecosystem for SQLite integration

**Alternatives Considered**:
- **Webpack**: Rejected - too complex configuration for simple vanilla JS app
- **Parcel**: Rejected - less mature ecosystem, slower build times
- **No bundler**: Rejected - production optimization and module resolution needed

**Best Practices**:
- Use `vite.config.js` for minimal configuration
- Leverage Vite's env variables (`import.meta.env`)
- Use dynamic imports for code splitting (P2/P3 features)
- Configure build output for static hosting

### 2. SQLite Integration in Browser

**Decision**: Use `sql.js` (SQLite compiled to WebAssembly) for client-side storage

**Rationale**:
- Pure client-side solution - no backend server needed
- Runs SQLite in browser via WebAssembly
- Full SQL support including complex queries
- Works offline after initial load
- Data persists in browser's IndexedDB or localStorage
- No network latency for database operations
- Aligns with "minimal dependencies" requirement

**Alternatives Considered**:
- **better-sqlite3**: Rejected - Node.js only, requires backend server
- **IndexedDB directly**: Rejected - NoSQL key-value store, harder to model relationships
- **LocalStorage**: Rejected - 5-10MB limit, no query capabilities
- **Backend with PostgreSQL**: Rejected - violates user requirement for local storage

**Best Practices**:
- Load sql.js WASM binary asynchronously
- Persist database to IndexedDB using `sql.js-httpvfs` or custom persistence layer
- Use transactions for batch operations
- Create indexes for name lookup performance
- Version database schema for future migrations

**Implementation Pattern**:
```javascript
// Initialize SQL.js
const SQL = await initSqlJs({
  locateFile: file => `/sql-wasm.wasm`
});

// Create or load database
const db = new SQL.Database();

// Execute queries
db.run("CREATE TABLE IF NOT EXISTS names (...)");
const results = db.exec("SELECT * FROM names WHERE criteria = ?", [criteria]);
```

### 3. Vanilla JavaScript Architecture

**Decision**: Use ES6+ modules with minimal framework-free architecture

**Rationale**:
- User explicitly requested "vanilla HTML, CSS, and JavaScript"
- Modern browsers support ES modules natively
- No framework learning curve or bloat
- Direct DOM manipulation is sufficient for simple UI
- Easier to understand and maintain
- Faster initial load time

**Alternatives Considered**:
- **React/Vue/Svelte**: Rejected - user wants minimal libraries
- **jQuery**: Rejected - unnecessary in modern browsers
- **Alpine.js**: Considered but rejected - adds dependency, vanilla JS sufficient

**Best Practices**:
- Use ES6 classes for component organization
- Implement simple state management (observer pattern)
- Use template literals for HTML generation
- Leverage Web Components for reusable UI elements (optional)
- Use CSS custom properties for theming
- Implement event delegation for performance

**Architecture Pattern**:
```javascript
// src/services/NameGenerator.js
export class NameGenerator {
  async generate(criteria) { /* ... */ }
}

// src/ui/NameDisplay.js
export class NameDisplay {
  constructor(container) { this.container = container; }
  render(names) { /* update DOM */ }
}

// src/main.js
import { NameGenerator } from './services/NameGenerator.js';
import { NameDisplay } from './ui/NameDisplay.js';
```

### 4. LLM Integration

**Decision**: Integrate with external LLM API (OpenAI, Anthropic, or local model via API)

**Rationale**:
- Spec assumes "existing LLM service API" per assumptions section
- Browser cannot run large language models locally (resource constraints)
- API integration provides flexibility to switch providers
- Prompt engineering handles content moderation

**Alternatives Considered**:
- **Local model in browser (WebLLM)**: Rejected - requires multi-GB model download, slow inference
- **Build custom LLM**: Rejected - out of scope per spec
- **Hardcoded name lists**: Rejected - defeats "AI-powered" requirement

**Best Practices**:
- Use fetch API with proper error handling
- Implement retry logic with exponential backoff
- Cache responses to reduce API calls (P2/P3 optimization)
- Use streaming responses for better UX if supported
- Handle rate limiting gracefully
- Store API key securely (environment variables, not in code)

**API Integration Pattern**:
```javascript
class LLMService {
  async generateNames(criteria) {
    const prompt = this.buildPrompt(criteria);
    const response = await fetch(this.apiEndpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ prompt, max_tokens: 500 })
    });
    return await response.json();
  }
  
  buildPrompt(criteria) {
    return `Generate 10 Chinese ${criteria.gender} names...`;
  }
}
```

### 5. Chinese Character Handling

**Decision**: Use Unicode UTF-8 encoding with pinyin library for romanization

**Rationale**:
- Modern browsers fully support Unicode/UTF-8
- JavaScript strings handle Chinese characters natively
- Need library for pinyin conversion (characters → romanization)

**Library Recommendation**: `pinyin-pro` or `pinyin` npm package

**Best Practices**:
- Ensure HTML meta tag includes `<meta charset="UTF-8">`
- Use appropriate fonts that support Chinese characters
- Implement proper text wrapping for CJK characters
- Handle tone marks in pinyin (e.g., "zhāng" vs "zhang")

### 6. Responsive Design

**Decision**: Use CSS Grid and Flexbox with mobile-first approach

**Rationale**:
- Native CSS features, no framework needed
- Excellent browser support
- Perfect for responsive layouts
- Minimal CSS required

**Best Practices**:
- Mobile-first media queries
- CSS custom properties for consistent spacing
- Touch-friendly tap targets (min 44x44px)
- Use `viewport` meta tag for mobile scaling

### 7. Testing Strategy

**Decision**: Use Vitest for testing (Vite-native test runner)

**Rationale**:
- Seamless integration with Vite
- Fast test execution
- Compatible with Jest API (familiar syntax)
- Supports ES modules natively
- Can test both Node.js (SQLite) and browser code

**Best Practices**:
- Unit tests for name generation logic
- Integration tests for LLM service calls (with mocks)
- DOM testing for UI components
- Database tests with in-memory SQLite

## Unresolved Questions

All technical questions resolved. No [NEEDS CLARIFICATION] items.

## Technology Stack Summary

| Component | Technology | Why Chosen |
|-----------|-----------|------------|
| Build Tool | Vite 5.x | Fast dev server, minimal config, optimized builds |
| Language | Vanilla JavaScript (ES2020+) | User requirement, modern browser support |
| Database | sql.js (SQLite in WASM) | Client-side SQL, offline support, no backend needed |
| LLM | External API (OpenAI/Anthropic) | Practical approach, per spec assumptions |
| Pinyin | pinyin-pro npm package | Accurate romanization of Chinese characters |
| Testing | Vitest | Vite-native, fast, Jest-compatible API |
| UI Framework | None (Vanilla JS) | User requirement, sufficient for simple UI |
| State Management | Custom (Observer pattern) | Lightweight, no library needed |
| Styling | CSS3 (Grid + Flexbox) | Modern, responsive, no framework needed |

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|-----------|
| LLM API costs | Medium | Implement rate limiting, cache responses, use cheaper models |
| LLM latency | Medium | Show loading states, implement timeout with fallback |
| Browser SQLite size limits | Low | Monitor IndexedDB quota, implement cleanup for old data |
| Chinese character display | Low | Include web-safe Chinese fonts, test across browsers |
| Offline functionality | Medium | Service worker for asset caching, IndexedDB for data persistence |

## Next Steps

✅ **Research Complete** - All technical decisions documented  
➡️ **Proceed to Phase 1**: Data model design, API contracts, quickstart guide
