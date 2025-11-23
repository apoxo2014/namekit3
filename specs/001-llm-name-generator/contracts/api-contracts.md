# API Contracts: LLM Name Generator

**Feature**: 001-llm-name-generator  
**Date**: 2025-11-19  
**Purpose**: Define internal service interfaces for name generation application

## Overview

Since this is a client-side web application with no backend API, these contracts define:
1. **JavaScript Service Interfaces** - Internal modules and their contracts
2. **External LLM API Integration** - Third-party service contracts

---

## 1. NameGeneratorService

**Purpose**: Core service for generating names via LLM

**Module**: `src/services/NameGeneratorService.js`

### Method: `generateNames(criteria)`

**Description**: Generate Chinese names based on user criteria

**Input**:
```javascript
{
  gender: "male" | "female" | "neutral",
  culture: "chinese",
  style?: "modern" | "traditional",           // P3 only
  strokeCountMin?: number,                     // P3 only
  strokeCountMax?: number,                     // P3 only
  excludedCharacters?: string[],               // P3 only
  tonePattern?: "varied" | "ascending" | "descending"  // P3 only
}
```

**Output** (Success):
```javascript
{
  requestId: "uuid-string",
  names: [
    {
      id: "uuid-string",
      nativeScript: "张伟",
      romanization: "Zhāng Wěi",
      romanizationPlain: "Zhang Wei",
      gender: "male",
      isFiltered: false,
      filterReason: null
    },
    // ... 4-9 more names
  ],
  responseTime: 3245,  // milliseconds
  timestamp: "2025-11-19T10:30:00Z"
}
```

**Output** (Error):
```javascript
{
  error: true,
  code: "LLM_SERVICE_UNAVAILABLE" | "INVALID_CRITERIA" | "TIMEOUT" | "RATE_LIMIT",
  message: "Human-readable error message",
  retryable: true | false
}
```

**Behavior**:
- P1: Uses basic prompt with gender + culture only
- P3: Includes advanced filters in prompt
- Timeout after 8 seconds
- Retries once on transient failures
- Filters offensive names before returning

**User Stories**: P1, P3

---

## 2. NameMeaningService

**Purpose**: Retrieve or generate detailed meaning explanations for names

**Module**: `src/services/NameMeaningService.js`

### Method: `getMeanings(nameId, language)`

**Description**: Get character-by-character meanings for a generated name

**Input**:
```javascript
{
  nameId: "uuid-string",
  language: "zh" | "en"  // Chinese or English
}
```

**Output** (Success):
```javascript
{
  nameId: "uuid-string",
  nativeScript: "张伟",
  characters: [
    {
      character: "张",
      position: 1,  // surname
      meaning: {
        chinese: "姓氏，源于黄帝之后",
        english: "Surname, descended from the Yellow Emperor"
      },
      culturalConnotations: "Common surname, associated with strength and leadership",
      traditionalAssociations: "Archery, expansion, opening up",
      strokeCount: 7,
      tone: 1
    },
    {
      character: "伟",
      position: 2,  // given name
      meaning: {
        chinese: "伟大、宏伟、卓越",
        english: "Great, magnificent, outstanding"
      },
      culturalConnotations: "Implies ambition and noble character",
      traditionalAssociations: "Achievement, greatness, high aspirations",
      strokeCount: 6,
      tone: 3
    }
  ]
}
```

**Output** (Error):
```javascript
{
  error: true,
  code: "NAME_NOT_FOUND" | "LLM_SERVICE_UNAVAILABLE",
  message: "Human-readable error message"
}
```

**Behavior**:
- Check database for cached meanings first
- If not cached, call LLM to generate meanings
- Store meanings in database for future requests
- Return meanings in requested language

**User Stories**: P2

---

## 3. DatabaseService

**Purpose**: Manage SQLite database operations and persistence

**Module**: `src/services/DatabaseService.js`

### Method: `saveGenerationRequest(request)`

**Description**: Persist a generation request and its results

**Input**:
```javascript
{
  id: "uuid-string",
  timestamp: "2025-11-19T10:30:00Z",
  criteria: { /* NameCriteria object */ },
  status: "pending" | "completed" | "failed",
  names: [ /* GeneratedName objects */ ],
  llmProvider: "openai",
  llmModel: "gpt-4",
  promptText: "string",
  responseTime: 3245
}
```

**Output** (Success):
```javascript
{
  success: true,
  requestId: "uuid-string"
}
```

**Output** (Error):
```javascript
{
  success: false,
  error: "Database write failed: [details]"
}
```

**Behavior**:
- Insert into generation_requests table
- Insert all names into generated_names table
- Persist database to IndexedDB
- Return success/failure

---

### Method: `saveMeanings(nameId, meanings)`

**Description**: Cache name meanings for a specific name

**Input**:
```javascript
{
  nameId: "uuid-string",
  meanings: [
    {
      character: "张",
      position: 1,
      meaningChinese: "...",
      meaningEnglish: "...",
      culturalConnotations: "...",
      traditionalAssociations: "...",
      strokeCount: 7,
      tone: 1
    },
    // ... more characters
  ]
}
```

**Output** (Success):
```javascript
{
  success: true,
  count: 2  // number of meanings saved
}
```

---

### Method: `getRequestHistory(limit)`

**Description**: Retrieve past generation requests

**Input**:
```javascript
{
  limit: 10  // default 10, max 100
}
```

**Output**:
```javascript
{
  requests: [
    {
      id: "uuid-string",
      timestamp: "2025-11-19T10:30:00Z",
      criteria: { /* NameCriteria */ },
      status: "completed",
      nameCount: 8
    },
    // ... more requests
  ]
}
```

---

## 4. External LLM API Contract

**Purpose**: Integration with third-party LLM service

**Provider**: OpenAI GPT-4 (or Anthropic Claude)

### Endpoint: `POST https://api.openai.com/v1/chat/completions`

**Request Headers**:
```http
Authorization: Bearer {API_KEY}
Content-Type: application/json
```

**Request Body** (P1 - Basic Generation):
```json
{
  "model": "gpt-4",
  "messages": [
    {
      "role": "system",
      "content": "You are a Chinese name generation expert. Generate culturally appropriate Chinese names with pinyin romanization."
    },
    {
      "role": "user",
      "content": "Generate 10 Chinese male names. Return JSON array with format: [{\"native\": \"张伟\", \"pinyin\": \"Zhāng Wěi\", \"pinyin_plain\": \"Zhang Wei\"}]"
    }
  ],
  "temperature": 0.8,
  "max_tokens": 500,
  "response_format": { "type": "json_object" }
}
```

**Response** (Success):
```json
{
  "id": "chatcmpl-xyz",
  "object": "chat.completion",
  "created": 1700000000,
  "model": "gpt-4",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "{\"names\": [{\"native\": \"张伟\", \"pinyin\": \"Zhāng Wěi\", \"pinyin_plain\": \"Zhang Wei\"}, ...]}"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 50,
    "completion_tokens": 200,
    "total_tokens": 250
  }
}
```

**Error Codes**:
- `401` - Invalid API key
- `429` - Rate limit exceeded
- `500` - Service error
- `503` - Service unavailable

---

### Endpoint: LLM API (P2 - Meanings)

**Request Body** (Name Meanings):
```json
{
  "model": "gpt-4",
  "messages": [
    {
      "role": "system",
      "content": "You are a Chinese character expert. Provide detailed meanings and cultural significance."
    },
    {
      "role": "user",
      "content": "Analyze the Chinese name '张伟'. For each character, provide: meaning in Chinese and English, cultural connotations, traditional associations, stroke count, and tone. Return as JSON."
    }
  ],
  "temperature": 0.3,
  "max_tokens": 800,
  "response_format": { "type": "json_object" }
}
```

---

## 5. UI Component Contracts

**Purpose**: Define interfaces for UI components (vanilla JS)

### NameInputForm Component

**Module**: `src/ui/NameInputForm.js`

**Events Emitted**:
```javascript
// When user submits criteria
{
  type: "generate",
  criteria: { /* NameCriteria object */ }
}

// When user changes settings
{
  type: "criteria-changed",
  criteria: { /* partial NameCriteria */ }
}
```

**Public Methods**:
- `render(container)` - Render form into DOM container
- `getCriteria()` - Get current form values as NameCriteria
- `reset()` - Clear form to defaults
- `setLoading(boolean)` - Show/hide loading state

---

### NameDisplayList Component

**Module**: `src/ui/NameDisplayList.js`

**Events Emitted**:
```javascript
// When user clicks a name (P2)
{
  type: "name-selected",
  nameId: "uuid-string",
  name: { /* GeneratedName object */ }
}

// When user clicks regenerate
{
  type: "regenerate",
  criteria: { /* last used NameCriteria */ }
}
```

**Public Methods**:
- `render(container)` - Render list into DOM container
- `setNames(names)` - Update display with new names
- `setLoading(boolean)` - Show/hide loading state
- `showError(message)` - Display error message

---

### NameDetailModal Component (P2)

**Module**: `src/ui/NameDetailModal.js`

**Events Emitted**:
```javascript
// When user closes modal
{
  type: "close"
}
```

**Public Methods**:
- `show(nameId, meanings, language)` - Display meanings modal
- `hide()` - Close modal
- `setLanguage(language)` - Switch between Chinese/English

---

## 6. Error Handling Contracts

**Standard Error Format**:
```javascript
{
  error: true,
  code: "ERROR_CODE",
  message: "User-friendly message",
  details?: "Technical details (optional)",
  retryable: boolean,
  timestamp: "ISO 8601"
}
```

**Error Codes**:
- `INVALID_CRITERIA` - User input validation failed
- `LLM_SERVICE_UNAVAILABLE` - LLM API is down
- `LLM_TIMEOUT` - Request took too long (>8s)
- `LLM_RATE_LIMIT` - Rate limit exceeded
- `DATABASE_ERROR` - SQLite operation failed
- `NETWORK_ERROR` - Network connectivity issue
- `CONTENT_FILTER` - All names were filtered out
- `UNKNOWN_ERROR` - Unexpected error

---

## Contract Versioning

**Current Version**: 1.0.0

**Compatibility**: 
- Breaking changes require MAJOR version bump
- New optional fields require MINOR version bump
- Bug fixes require PATCH version bump

**Next**: Create quickstart guide for developers
