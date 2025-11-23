# Feature Specification: Name Expectations Field

**Feature ID**: 002-name-expectations  
**Priority**: P2  
**Status**: Draft  
**Created**: 2025-11-21  
**Last Updated**: 2025-11-21

---

## Overview

**What**: Add an optional "Expectations" text field to the name generation form, allowing users to describe their preferences or desired meanings for the generated names. The LLM will consider these expectations when generating culturally appropriate Chinese names.

**Why**: Users often have specific preferences for name meanings, such as希望聪明 (希望孩子聪明intelligent), 平安健康 (safe and healthy), or 事业有成 (successful career). This feature allows users to express these expectations, resulting in more personalized and meaningful name suggestions.

**Who**: All users of the name generator who want names with specific meanings or characteristics beyond just gender specification.

---

## User Scenarios & Testing

### Primary User Flow

**Scenario 1: User specifies expectations**
1. User selects gender (e.g., "male")
2. User optionally specifies surname (e.g., "张")
3. User enters expectations in text field (e.g., "希望孩子聪明intelligent, 有智慧wisdom")
4. User clicks "Generate Names"
5. System calls LLM with expectations included in prompt
6. LLM generates 10 names that incorporate the desired meanings
7. System displays names with pinyin and brief explanations showing how they match expectations

**Acceptance Criteria**:
- Expectations field accepts free-form text input
- Maximum 200 characters for expectations
- LLM prompt clearly instructs to incorporate user expectations
- Generated names' explanations reference the specified expectations
- Expectations are optional - system works normally when field is empty

**Scenario 2: User leaves expectations empty**
1. User fills required fields (gender, culture)
2. Leaves expectations field blank
3. Clicks "Generate Names"
4. System generates names normally without specific expectations
5. Names are appropriate for gender and cultural context

**Acceptance Criteria**:
- Empty expectations field does not cause errors
- LLM generates appropriate names based on other criteria only
- System behavior matches current functionality when no expectations provided

---

## Functional Requirements

### FR1: Expectations Input Field
- **Description**: Add text input field for name expectations/preferences
- **Mandatory**: Yes
- **Details**:
  - Label: "取名期望 Name Expectations (可选 Optional)"
  - Placeholder text: "例如：希望聪明、平安健康、事业有成 e.g. intelligent, healthy, successful"
  - Input type: Multi-line text area
  - Maximum length: 200 characters
  - Character counter显示剩余字符
  - Positioned after surname field, before generate button

### FR2: Input Validation
- **Description**: Validate expectations field input
- **Mandatory**: Yes
- **Details**:
  - Field is optional (can be empty)
  - If provided, must not exceed 200 characters
  - No validation on content (allow any Unicode text)
  - Trim whitespace before sending to LLM

### FR3: LLM Prompt Integration
- **Description**: Include expectations in LLM prompt when provided
- **Mandatory**: Yes
- **Details**:
  - Add expectations as a dedicated section in prompt
  - Instruction to LLM: "User's expectations for the name: {expectations}. Please generate names that reflect these desired meanings or characteristics."
  - Prompt should emphasize matching expectations while maintaining cultural appropriateness
  - If no expectations provided, omit this section from prompt

### FR4: Response Explanation Enhancement
- **Description**: Generated names should reference how they match expectations
- **Mandatory**: Yes (when expectations provided)
- **Details**:
  - Name explanations should explicitly mention how they align with user expectations
  - Example: "张慧 - 慧 means wisdom/intelligent, matching your expectation for intelligence"
  - Maintain existing explanation format for names when no expectations given

---

## Success Criteria

**Measurable Outcomes**:
1. Users can input expectations up to 200 characters
2. LLM generates names that incorporate specified expectations in >80% of cases
3. Name explanations reference user expectations when provided
4. Feature does not break existing functionality when expectations field is empty
5. Form validation prevents submissions exceeding character limit

**Technology-agnostic**:
- Users successfully express name preferences in natural language
- Generated names demonstrably align with stated expectations
- Character limit provides guidance without being restrictive

---

## Assumptions

1. **Language Support**: Expectations can be entered in Chinese, English, or mixed text
2. **LLM Capability**: Current LLM (DeepSeek-chat) can understand and incorporate natural language expectations into name generation
3. **Response Format**: LLM will continue returning JSON array format with name and reason fields
4. **Character Limit**: 200 characters is sufficient for most user expectations (typical expectations are 10-50 characters)
5. **No Semantic Analysis**: System will pass expectations directly to LLM without pre-processing or keyword extraction

---

## Constraints & Dependencies

### Technical Constraints
- Must integrate with existing form validation system
- Must not increase LLM token usage beyond current limits (prompt + completion < 2000 tokens)
- Must work with existing DeepSeek API integration

### Dependencies
- **Existing**: NameInputForm.js component
- **Existing**: validation.js module
- **Existing**: LLMService.js prompt building
- **No new libraries required**

### Out of Scope (for this feature)
- Predefined expectation templates or suggestions
- Semantic analysis or keyword extraction from expectations text
- Multi-language translation of expectations
- Expectation history or favorites

---

## Notes

- This feature builds on existing surname specification functionality (added in previous session)
- Expectations field provides maximum flexibility - users can describe meanings, characteristics, values, or aspirations
- LLM's natural language understanding handles diverse expectation formats
- Future enhancement could add suggestion chips for common expectations (e.g., "智慧", "健康", "成功")

---

**Next Steps**: 
1. Review and approve specification
2. Run `/speckit.plan` to create technical implementation plan
3. Execute implementation via `/speckit.implement`
