/**
 * Pinyin conversion utilities using pinyin-pro library
 */

import { pinyin } from 'pinyin-pro';

/**
 * Convert Chinese characters to pinyin with tone marks
 * @param {string} text - Chinese text
 * @returns {string} Pinyin with tone marks (e.g., "Zhāng Wěi")
 */
export function toPinyinWithTones(text) {
  if (!text) return '';
  
  return pinyin(text, {
    toneType: 'symbol',
    type: 'array',
    separator: ' '
  }).map(p => capitalize(p)).join(' ');
}

/**
 * Convert Chinese characters to plain pinyin without tone marks
 * @param {string} text - Chinese text
 * @returns {string} Plain pinyin (e.g., "Zhang Wei")
 */
export function toPinyinPlain(text) {
  if (!text) return '';
  
  return pinyin(text, {
    toneType: 'none',
    type: 'array',
    separator: ' '
  }).map(p => capitalize(p)).join(' ');
}

/**
 * Get tone numbers for Chinese characters
 * @param {string} text - Chinese text
 * @returns {number[]} Array of tone numbers (1-5, where 5 is neutral)
 */
export function getTones(text) {
  if (!text) return [];
  
  const result = pinyin(text, {
    toneType: 'num',
    type: 'array'
  });
  
  return result.map(p => {
    const match = p.match(/\d/);
    return match ? parseInt(match[0]) : 5; // 5 for neutral tone
  });
}

/**
 * Check if tone pattern is pleasing (P3 feature)
 * @param {number[]} tones - Array of tone numbers
 * @param {string} pattern - Desired pattern ('varied', 'ascending', 'descending')
 * @returns {boolean}
 */
export function checkTonePattern(tones, pattern) {
  if (!tones || tones.length === 0) return true;
  if (!pattern) return true;

  switch (pattern) {
    case 'varied':
      // Check that not all tones are the same
      return new Set(tones).size > 1;
    
    case 'ascending':
      // Check if tones generally increase
      for (let i = 1; i < tones.length; i++) {
        if (tones[i] < tones[i - 1]) return false;
      }
      return true;
    
    case 'descending':
      // Check if tones generally decrease
      for (let i = 1; i < tones.length; i++) {
        if (tones[i] > tones[i - 1]) return false;
      }
      return true;
    
    default:
      return true;
  }
}

/**
 * Capitalize first letter of a string
 * @param {string} str - Input string
 * @returns {string}
 */
function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Get detailed pinyin information for a character
 * @param {string} char - Single Chinese character
 * @returns {Object} { pinyin: string, tone: number, pinyinPlain: string }
 */
export function getCharacterPinyin(char) {
  if (!char || char.length !== 1) {
    return { pinyin: '', tone: 0, pinyinPlain: '' };
  }

  const withTone = pinyin(char, { toneType: 'symbol' });
  const withoutTone = pinyin(char, { toneType: 'none' });
  const toneNum = pinyin(char, { toneType: 'num' });
  
  const toneMatch = toneNum.match(/\d/);
  const tone = toneMatch ? parseInt(toneMatch[0]) : 5;

  return {
    pinyin: capitalize(withTone),
    tone,
    pinyinPlain: capitalize(withoutTone)
  };
}
