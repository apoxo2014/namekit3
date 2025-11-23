/**
 * Content filtering and name processing utilities
 */

// Offensive or inappropriate characters to filter
const INAPPROPRIATE_CHARS = [
  '死', '凶', '杀', '鬼', '尸', '丧', '灾', '祸', '病', '疯',
  '贱', '奴', '娼', '妓', '淫', '骚', '屎', '粪', '屁', '臭'
];

// Inappropriate word combinations
const INAPPROPRIATE_WORDS = [
  '死鬼', '凶手', '杀人', '丧事', '灾祸', '疯子'
];

/**
 * Check if name contains inappropriate content
 * @param {string} name - Chinese name to check
 * @returns {Object} { isFiltered: boolean, reason: string|null }
 */
export function filterInappropriateContent(name) {
  if (!name || typeof name !== 'string') {
    return { isFiltered: false, reason: null };
  }

  // Check for inappropriate characters
  for (const char of INAPPROPRIATE_CHARS) {
    if (name.includes(char)) {
      return {
        isFiltered: true,
        reason: `Contains inappropriate character: ${char}`
      };
    }
  }

  // Check for inappropriate word combinations
  for (const word of INAPPROPRIATE_WORDS) {
    if (name.includes(word)) {
      return {
        isFiltered: true,
        reason: `Contains inappropriate word: ${word}`
      };
    }
  }

  return { isFiltered: false, reason: null };
}

/**
 * Apply advanced filtering criteria (P3 feature)
 * @param {string} name - Chinese name
 * @param {Object} criteria - Filtering criteria
 * @returns {boolean} true if name passes filters
 */
export function applyAdvancedFilters(name, criteria) {
  if (!criteria) return true;

  // Check excluded characters
  if (criteria.excludedCharacters && Array.isArray(criteria.excludedCharacters)) {
    for (const char of criteria.excludedCharacters) {
      if (name.includes(char)) {
        return false;
      }
    }
  }

  // Additional filters can be added here for P3 features
  // - Stroke count filtering
  // - Tone pattern filtering
  // These require integration with pinyin/stroke count data

  return true;
}

/**
 * Deduplicate names in a list
 * @param {Array} names - Array of name objects
 * @returns {Array} Deduplicated array
 */
export function deduplicateNames(names) {
  const seen = new Set();
  return names.filter(nameObj => {
    const key = nameObj.nativeScript || nameObj.native_script;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

/**
 * Sort names by quality score (placeholder for future ML ranking)
 * @param {Array} names - Array of name objects
 * @returns {Array} Sorted array
 */
export function sortNamesByQuality(names) {
  // For now, just return as-is (could add ML-based ranking in future)
  return names;
}
