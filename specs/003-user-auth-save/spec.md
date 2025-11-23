# Feature Specification: User Authentication & Cloud History (Supabase)

**Feature ID**: 003-user-auth-save  
**Priority**: P2  
**Status**: Approved - Supabase Implementation  
**Created**: 2025-11-21  
**Last Updated**: 2025-11-21

**Implementation Approach**: Supabase (PostgreSQL + Auth) - Frontend-only, no custom backend

---

## Overview

**What**: Add user registration, login, and cloud-based history saving using Supabase, allowing users to access their saved name generations from any device.

**Why**: Users want to save their generated names permanently and access them across devices. Supabase provides:
- Free cloud database (PostgreSQL)
- Built-in authentication (no backend code needed)
- Cross-device synchronization
- Permanent storage

**Who**: All users who want to save names and access them from multiple devices.

---

## Technical Architecture

**Stack**:
- **Frontend**: Existing Vite + Vanilla JS
- **Backend**: Supabase (serverless)
- **Database**: PostgreSQL (Supabase managed)
- **Auth**: Supabase Auth (email/password)
- **Cost**: Free tier (500MB database, unlimited auth)

**No custom backend server required** - Frontend calls Supabase API directly
- Review previously generated names at any time
- Compare different name generation attempts
- Build a personal collection of favorite name candidates
- Access history without creating an account

**Who**: All users who want to save and revisit name suggestions on their current device.

---

## User Scenarios & Testing

### Primary User Flow

**Scenario 1: Auto-save after generation**
1. User generates names with criteria
2. System automatically saves result to browser localStorage
3. User sees "Saved to history" notification (brief toast/banner)
4. User can immediately click "View History" link to see saved items

**Acceptance Criteria**:
- All successful generations automatically saved
- Save operation completes instantly (<100ms)
- Notification appears for 2 seconds
- No save button needed (automatic)

**Scenario 2: Viewing saved history**
1. User clicks "History" button in navigation
2. System displays modal/page with list of saved generations (newest first)
3. Each entry shows: date/time, criteria, number of names, first name preview
4. User clicks entry to expand and view all names
5. User can delete individual entries

**Acceptance Criteria**:
- History loads instantly from localStorage
- Maximum 50 saved generations displayed (oldest auto-deleted)
- Each entry shows clear timestamp and criteria summary
- Delete button requires single click (no confirmation for simplicity)

**Scenario 3: Clear all history**
1. User clicks "Clear History" button at bottom of history view
2. System shows confirmation dialog: "Delete all saved names?"
3. User confirms
4. All history cleared from localStorage
5. Empty state message shown

**Acceptance Criteria**:
- Confirmation dialog prevents accidental deletion
- Clear operation instant
- Empty state is helpful (suggests generating new names)

**Scenario 4: Storage limit handling**
1. User has 50 saved generations (maximum)
2. User generates new names
3. System auto-deletes oldest entry
4. New generation saved
5. User sees brief notification: "Oldest history removed (50 item limit)"

**Acceptance Criteria**:
- FIFO deletion (first in, first out)
- User informed when old entries are deleted
- No data corruption

---

## Functional Requirements

### FR1: Auto-Save Generations
- **Description**: Automatically save all successful name generations to localStorage
- **Mandatory**: Yes
- **Details**:
  - Save after LLM response and name processing complete
  - Saved data includes:
    - All generated names (nativeScript, romanization, reason)
    - Criteria used (gender, surname, expectations, culture)
    - Timestamp (ISO 8601 format)
    - Unique ID (UUID v4)
  - Maximum 50 entries (configurable constant)
  - Oldest entries auto-deleted when limit reached
  - No save on error/failed generation

### FR2: History View
- **Description**: Display saved generations in accessible interface
- **Mandatory**: Yes
- **Details**:
  - "History" button in main navigation
  - Modal or side panel display (non-intrusive)
  - List view showing:
    - Relative time (e.g., "2 hours ago", "Yesterday")
    - Criteria summary (e.g., "Male, 张, hopes for intelligence")
    - Name count
    - First name as preview
  - Click to expand full details (all names visible)
  - Scroll if >10 entries
  - Empty state when no history

### FR3: Delete Operations
- **Description**: Remove individual or all history entries
- **Mandatory**: Yes
- **Details**:
  - Delete icon/button on each entry
  - Single click to delete (no confirmation for individual)
  - "Clear All History" button at bottom
  - Confirmation dialog for "Clear All"
  - Deletion updates UI immediately
  - localStorage updated synchronously

### FR4: History Persistence
- **Description**: Maintain history across browser sessions
- **Mandatory**: Yes
- **Details**:
  - Data stored in `localStorage` under key `namekit_history`
  - JSON serialization of array of objects
  - Survive page refresh, browser restart
  - Scoped to current origin (domain)
  - No server communication

### FR5: Storage Management
- **Description**: Handle localStorage size limits gracefully
- **Mandatory**: Yes
- **Details**:
  - Monitor localStorage usage
  - If storage full, delete oldest entries until space available
  - Maximum 50 entries enforced at application level
  - Estimate: ~50 entries = ~200KB (well under 5MB limit)
  - Error handling if localStorage unavailable (private browsing)

---

## Success Criteria

**Measurable Outcomes**:
1. 100% of successful generations automatically saved
2. History view loads instantly (<50ms)
3. Save operation completes in <100ms
4. Users can access history across sessions (same browser)
5. Storage limit (50 entries) never exceeded
6. No localStorage errors in normal usage

**Technology-agnostic**:
- Users can review past generations without account creation
- History persists across browser restarts
- Simple and intuitive interface

---

## Assumptions

1. **Browser Support**: Modern browsers support localStorage (>99% coverage)
2. **Storage Availability**: Users not in private/incognito mode (or handle gracefully)
3. **Single Device**: History not synced across devices (acceptable trade-off)
4. **Storage Limit**: localStorage 5-10MB limit sufficient for 50 generations
5. **No Authentication**: No user login required
6. **Data Privacy**: Data stays on user's device, not transmitted to server
7. **Cache Clearing**: User understands clearing browser cache deletes history
8. **MVP Limit**: 50 entries sufficient for most users

---

## Constraints & Dependencies

### Technical Constraints
- Must handle localStorage quota exceeded errors
- Must handle private browsing mode (localStorage disabled)
- Must serialize/deserialize JSON safely
- Must maintain backward compatibility with existing code

### Dependencies
- **Existing**: Current name generation flow (no changes)
- **New**: LocalStorage management utility
- **New**: History UI component
- **Modified**: Main navigation (add History button)
- **No external libraries required**

### Out of Scope
- Cross-device synchronization
- Cloud backup
- User accounts or authentication
- Sharing history with others
- Export to file (can be added later easily)
- Favorite/star specific names within history

---

## Implementation Notes

### localStorage Schema
```javascript
// Key: 'namekit_history'
// Value: JSON array of generation objects
[
  {
    "id": "uuid-v4-string",
    "timestamp": "2025-11-21T02:30:00.000Z",
    "criteria": {
      "gender": "male",
      "culture": "chinese",
      "surname": "张",
      "expectations": "希望聪明"
    },
    "names": [
      {
        "nativeScript": "张慧",
        "romanization": "zhāng huì",
        "reason": "慧字代表智慧..."
      }
      // ... more names
    ]
  }
  // ... more generations (max 50)
]
```

### Error Handling
- If localStorage unavailable: show warning banner "History not available (private browsing?)"
- If storage full: auto-delete oldest entries
- If JSON parse error: clear corrupted data, start fresh

### UI Placement
- "History" button in header next to app title
- History view: modal overlay with close button
- Mobile-friendly responsive design

---

## Notes

**Advantages of this approach**:
- ✅ Zero backend infrastructure required
- ✅ Instant implementation (4-6 hours)
- ✅ No hosting costs
- ✅ Simple and maintainable
- ✅ Privacy-preserving (data stays local)

**Limitations** (acceptable for MVP):
- ❌ No cross-device sync
- ❌ Data lost if cache cleared
- ❌ 50 entry limit (vs unlimited with backend)

**Future Migration Path**:
- If user demand justifies, can add backend sync later
- localStorage data can be uploaded during migration
- Current implementation won't be wasted effort

---

**Next Steps**: 
1. ✅ Specification approved
2. Implement LocalStorage service
3. Add History UI component
4. Update navigation
5. Test across browsers


**Why**: Users currently lose their generated names when they close the browser or switch devices. By adding user accounts and save functionality, users can:
- Review previously generated names at any time
- Compare different name generation attempts
- Share their saved names across devices
- Build a personal collection of favorite name candidates

**Who**: Users who want to save and revisit name suggestions, especially those generating names over multiple sessions or seeking input from family members on different devices.

---

## User Scenarios & Testing

### Primary User Flow

**Scenario 1: New user registration and first save**
1. User visits the application (not logged in)
2. User generates names with criteria
3. System displays "Save these names?" prompt with "Sign up to save" button
4. User clicks "Sign up to save"
5. System shows registration form (email, password, optional display name)
6. User completes registration
7. System creates account, logs user in automatically
8. System saves the current generation result to user's history
9. User sees "Saved successfully" confirmation and "View History" link

**Acceptance Criteria**:
- Registration form validates email format and password strength (min 8 characters)
- User receives email verification (can be delayed for MVP)
- Current generation result is automatically saved after registration
- User can access history page immediately after registration

**Scenario 2: Existing user login and save**
1. Returning user visits application
2. User clicks "Log In" button in header
3. System shows login form (email, password, "Remember me" checkbox)
4. User enters credentials and logs in
5. User generates names
6. User clicks "Save" button below results
7. System saves generation to user's history with timestamp
8. User can add optional notes/tags to saved generation

**Acceptance Criteria**:
- Login persists across browser sessions if "Remember me" checked
- Save button appears for all authenticated users
- Saved generations include full context (criteria, timestamp, notes)
- User sees save confirmation

**Scenario 3: Viewing and managing saved history**
1. Logged-in user clicks "My History" in navigation
2. System displays list of saved generations (newest first)
3. Each entry shows: date, criteria used, number of names, preview
4. User can click entry to view full details
5. User can delete unwanted saved generations
6. User can add notes or favorite specific names within a generation

**Acceptance Criteria**:
- History loads within 2 seconds
- Pagination or infinite scroll for >20 saved generations
- Deletion requires confirmation
- Favorited names are highlighted/marked

**Scenario 4: Anonymous user flow**
1. User visits application without logging in
2. User generates names successfully
3. Results display with "Sign up to save these names" prompt
4. User can continue using application without account
5. Browser tab shows disclaimer: "Names not saved - create account to save"

**Acceptance Criteria**:
- All generation features work without authentication
- Clear prompts encourage account creation without being intrusive
- No data is lost if user decides to register later (can save current results)

---

## Functional Requirements

### FR1: User Registration
- **Description**: Allow new users to create accounts
- **Mandatory**: Yes
- **Details**:
  - Email-based registration (email as username)
  - Password requirements: minimum 8 characters, at least one number
  - Optional display name (defaults to email prefix)
  - Email verification link sent (can be implemented async for MVP)
  - Duplicate email check before account creation
  - Account creation timestamp recorded

### FR2: User Authentication
- **Description**: Secure login/logout functionality
- **Mandatory**: Yes
- **Details**:
  - Email + password authentication
  - "Remember me" option for persistent sessions (30 days)
  - Session timeout after 7 days of inactivity (if "remember me" not checked)
  - Logout clears session data
  - Failed login attempts limited (5 attempts, 15-minute lockout)
  - Password reset via email link

### FR3: Save Generation Results
- **Description**: Store name generation results to user account
- **Mandatory**: Yes
- **Details**:
  - Save button appears after generation (authenticated users only)
  - Saved data includes:
    - All generated names with pinyin and reasons
    - Criteria used (gender, surname, expectations)
    - Generation timestamp
    - Optional user notes (added at save time or later)
  - Auto-save option (checkbox): automatically save all generations
  - Maximum 100 saved generations per user (MVP limit)

### FR4: History Management
- **Description**: View and manage saved generations
- **Mandatory**: Yes
- **Details**:
  - Dedicated "My History" page
  - List view showing:
    - Generation date/time
    - Criteria summary
    - Name count
    - First 2-3 names as preview
  - Detail view showing full generation with all names
  - Delete functionality with confirmation dialog
  - Search/filter by date range or criteria
  - Export functionality (download as JSON or text file)

### FR5: Favorite Names
- **Description**: Mark specific names as favorites within saved generations
- **Mandatory**: No (Nice to have)
- **Details**:
  - Star/heart icon on individual names
  - "Favorites" filter in history view
  - Favorite names aggregated across all saved generations
  - Separate "My Favorites" page showing all favorited names

### FR6: Session Management
- **Description**: Maintain user session state
- **Mandatory**: Yes
- **Details**:
  - Display logged-in user's name/email in header
  - Show authentication status clearly
  - Preserve session across page refreshes
  - Handle session expiration gracefully
  - Redirect to login for protected actions

---

## Success Criteria

**Measurable Outcomes**:
1. Users can register an account in under 1 minute
2. Login process completes in under 5 seconds
3. Save operation completes in under 2 seconds
4. Users successfully save >80% of generations after first save
5. Saved history loads and displays within 3 seconds
6. >60% of registered users save at least one generation within first session
7. Account creation increases overall user engagement by >40% (measured by return visits)

**Technology-agnostic**:
- Users can access their saved names from any device after logging in
- Account system is secure and protects user data
- Save/load operations are reliable with <1% failure rate

---

## Assumptions

1. **Backend Infrastructure**: Application will add a backend server (Node.js/Express or similar) to handle authentication and data storage
2. **Database**: Will use PostgreSQL or MongoDB for user accounts and saved generations
3. **Email Service**: Third-party email service (SendGrid, Mailgun) for verification and password reset emails
4. **Session Storage**: JWT tokens for stateless authentication OR server-side sessions with Redis
5. **Security**: HTTPS enforced for all authentication-related requests
6. **Data Privacy**: User data (email, saved names) is private and not shared
7. **MVP Limits**: 
   - 100 saved generations per user (can be increased later)
   - Email verification can be optional at registration (verified later)
   - Social login (Google, Facebook) is out of scope for MVP
8. **Existing Database**: Current client-side SQLite database (sql.js) will be migrated to server-side storage
9. **Backward Compatibility**: Anonymous users can still use app without accounts (existing functionality preserved)

---

## Constraints & Dependencies

### Technical Constraints
- **Major Architecture Change**: Requires adding backend server infrastructure
- **Database Migration**: Current client-side data needs migration path
- **CORS Handling**: Frontend will make cross-origin requests to backend API
- **Security Compliance**: Must implement proper password hashing (bcrypt), HTTPS, CSRF protection

### Dependencies
- **New**: Backend framework (Node.js + Express recommended)
- **New**: Database system (PostgreSQL or MongoDB)
- **New**: Authentication library (Passport.js or similar)
- **New**: Email service integration
- **Existing**: Current LLMService and name generation logic (no changes)
- **Modified**: DatabaseService (needs backend API integration)

### Performance Considerations
- Backend API response time <500ms for save/load operations
- Database queries optimized with proper indexing
- Rate limiting on registration/login endpoints (prevent abuse)

### Out of Scope (for this feature)
- Social login (Google, Facebook, WeChat)
- Two-factor authentication (2FA)
- Account deletion or data export (GDPR compliance features)
- User profile editing beyond display name
- Sharing saved generations with other users
- Real-time collaboration features
- Mobile app native authentication

---

## Architecture Notes

### Required Infrastructure Changes

**Backend Server** (New):
- REST API for user management and data operations
- Endpoints:
  - `POST /api/auth/register` - Create account
  - `POST /api/auth/login` - Authenticate user
  - `POST /api/auth/logout` - End session
  - `POST /api/auth/reset-password` - Password reset
  - `GET /api/history` - Retrieve saved generations
  - `POST /api/history` - Save new generation
  - `DELETE /api/history/:id` - Delete saved generation
  - `PATCH /api/history/:id/favorite` - Toggle favorite on name

**Database Schema** (New):
```
users:
  - id (UUID, primary key)
  - email (unique, indexed)
  - password_hash
  - display_name
  - created_at
  - email_verified (boolean)
  - last_login_at

saved_generations:
  - id (UUID, primary key)
  - user_id (foreign key to users)
  - criteria_json (JSON)
  - names_json (JSON array)
  - notes (text, nullable)
  - created_at
  - updated_at

favorite_names:
  - id (UUID, primary key)
  - user_id (foreign key)
  - generation_id (foreign key)
  - name_text
  - created_at
```

**Frontend Changes**:
- New components: LoginForm, RegistrationForm, HistoryList, HistoryDetail
- New service: AuthService (handles login/logout/session)
- Modified: DatabaseService (delegates to backend API instead of client-side SQLite)
- Navigation updates: Add "Log In", "My History" links

### Migration Path
1. **Phase 1**: Deploy backend API without breaking current frontend
2. **Phase 2**: Update frontend to use backend for new saves (old generations stay client-side)
3. **Phase 3**: Optional data migration tool for users to upload their client-side history

---

## Notes

**This feature represents a significant architectural shift** from a purely client-side application to a full-stack application. Key considerations:

1. **Hosting Costs**: Backend server and database will require ongoing hosting (vs. current static hosting)
2. **Development Time**: Estimated 40-60 hours for backend + frontend integration (vs. 4-8 hours for typical features)
3. **Security Responsibility**: Application now handles sensitive user data (emails, passwords)
4. **Compliance**: May trigger GDPR/privacy requirements depending on user base

**Alternative Approach** (Lightweight):
- Use browser localStorage for basic history saving (no backend required)
- Limit: History only available on same browser/device
- Advantage: Much faster to implement (4-6 hours), no hosting costs
- Trade-off: No cross-device sync, data lost if browser cache cleared

**Recommendation**: Consider lightweight localStorage approach first, then upgrade to full backend if user demand justifies the infrastructure investment.

---

**Next Steps**: 
1. **Architecture Review**: Evaluate backend infrastructure options and hosting costs
2. **Decision**: Full backend vs. localStorage-based approach
3. If approved: Run `/speckit.plan` to create technical implementation plan
