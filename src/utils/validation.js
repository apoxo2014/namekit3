/**
 * Input validation utilities
 */

/**
 * Validate name generation criteria
 * @param {Object} criteria - Name criteria object
 * @returns {Object} { valid: boolean, errors: string[] }
 */
export function validateCriteria(criteria) {
  const errors = [];

  // Validate gender
  const validGenders = ['male', 'female', 'neutral'];
  if (!criteria.gender) {
    errors.push('Gender is required');
  } else if (!validGenders.includes(criteria.gender)) {
    errors.push(`Gender must be one of: ${validGenders.join(', ')}`);
  }

  // Validate culture
  const validCultures = ['chinese'];
  if (!criteria.culture) {
    errors.push('Culture is required');
  } else if (!validCultures.includes(criteria.culture)) {
    errors.push(`Culture must be one of: ${validCultures.join(', ')}`);
  }

  // Validate surname (optional)
  if (criteria.surname) {
    const chineseCharRegex = /^[\u4e00-\u9fff]{1,2}$/;
    if (!chineseCharRegex.test(criteria.surname)) {
      errors.push('Surname must be 1-2 Chinese characters');
    }
  }

  // Validate expectations (optional)
  if (criteria.expectations) {
    if (criteria.expectations.length > 200) {
      errors.push('Expectations must not exceed 200 characters');
    }
  }

  // Validate stroke count (P3 feature)
  if (criteria.strokeCountMin !== undefined && criteria.strokeCountMin !== null) {
    if (criteria.strokeCountMin < 1) {
      errors.push('Minimum stroke count must be at least 1');
    }
  }

  if (criteria.strokeCountMax !== undefined && criteria.strokeCountMax !== null) {
    if (criteria.strokeCountMin && criteria.strokeCountMax < criteria.strokeCountMin) {
      errors.push('Maximum stroke count must be greater than or equal to minimum');
    }
  }

  // Validate excluded characters (P3 feature)
  if (criteria.excludedCharacters) {
    if (!Array.isArray(criteria.excludedCharacters)) {
      errors.push('Excluded characters must be an array');
    } else {
      // Basic check for Chinese characters
      const chineseCharRegex = /[\u4e00-\u9fff]/;
      for (const char of criteria.excludedCharacters) {
        if (!chineseCharRegex.test(char)) {
          errors.push(`Invalid Chinese character: ${char}`);
          break;
        }
      }
    }
  }

  // Validate tone pattern (P3 feature)
  if (criteria.tonePattern) {
    const validPatterns = ['varied', 'ascending', 'descending'];
    if (!validPatterns.includes(criteria.tonePattern)) {
      errors.push(`Tone pattern must be one of: ${validPatterns.join(', ')}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Validate Chinese name format
 * @param {string} name - Chinese name
 * @returns {boolean}
 */
export function isValidChineseName(name) {
  if (!name || typeof name !== 'string') return false;
  
  // Chinese names are typically 2-4 characters
  const length = name.length;
  if (length < 2 || length > 4) return false;
  
  // Check if all characters are Chinese
  const chineseCharRegex = /^[\u4e00-\u9fff]+$/;
  return chineseCharRegex.test(name);
}

/**
 * Sanitize user input
 * @param {string} input - User input string
 * @returns {string}
 */
export function sanitizeInput(input) {
  if (!input || typeof input !== 'string') return '';
  return input.trim();
}

/**
 * Validate API key format
 * @param {string} apiKey - API key
 * @returns {boolean}
 */
export function isValidApiKey(apiKey) {
  if (!apiKey || typeof apiKey !== 'string') return false;
  // Basic validation - at least 20 characters
  return apiKey.length >= 20;
}
