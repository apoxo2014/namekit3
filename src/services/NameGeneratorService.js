/**
 * NameGeneratorService - Orchestrates the name generation workflow
 */

import { llmService } from './LLMService.js';
import { databaseService } from './DatabaseService.js';
import { validateCriteria } from '../utils/validation.js';
import { filterInappropriateContent, applyAdvancedFilters, deduplicateNames } from '../utils/filters.js';
import { toPinyinWithTones, toPinyinPlain } from '../utils/pinyin.js';

class NameGeneratorService {
  /**
   * Generate names based on criteria
   * @param {Object} criteria - Name generation criteria
   * @returns {Promise<Object>} { requestId: string, names: Array }
   */
  async generateNames(criteria) {
    // Validate criteria
    const validation = validateCriteria(criteria);
    if (!validation.valid) {
      throw new Error(`Invalid criteria: ${validation.errors.join(', ')}`);
    }

    // Create generation request
    const requestId = this.generateId();
    const timestamp = new Date().toISOString();
    
    const request = {
      id: requestId,
      timestamp,
      criteria,
      status: 'pending',
      llmProvider: llmService.provider,
      llmModel: llmService.model,
      promptText: '',
      responseTime: null
    };

    // Save initial request
    await databaseService.saveGenerationRequest(request);

    try {
      // Call LLM service
      const llmResult = await llmService.generateNames(criteria);
      
      // Update request with prompt text
      request.promptText = llmResult.promptText;
      
      // Process and filter names
      const processedNames = await this.processNames(
        llmResult.names,
        requestId,
        criteria
      );

      // Save names to database
      for (const name of processedNames) {
        await databaseService.saveGeneratedName(name);
      }

      // Update request status
      await databaseService.updateRequestStatus(
        requestId,
        'completed',
        llmResult.responseTime
      );

      // Return only non-filtered names
      const validNames = processedNames.filter(n => !n.isFiltered);

      return {
        requestId,
        names: validNames
      };

    } catch (error) {
      // Update request with error
      await databaseService.updateRequestStatus(
        requestId,
        'failed',
        null,
        error.message
      );

      throw error;
    }
  }

  /**
   * Process raw names from LLM
   * @param {Array} rawNames - Raw names from LLM
   * @param {string} requestId - Request ID
   * @param {Object} criteria - Generation criteria
   * @returns {Promise<Array>} Processed name objects
   */
  async processNames(rawNames, requestId, criteria) {
    const processedNames = [];

    for (const rawName of rawNames) {
      const nameId = this.generateId();
      const nativeScript = rawName.name.trim();

      // Skip if invalid
      if (!nativeScript || nativeScript.length < 2 || nativeScript.length > 4) {
        continue;
      }

      // Generate pinyin
      const romanization = toPinyinWithTones(nativeScript);
      const romanizationPlain = toPinyinPlain(nativeScript);

      // Check for inappropriate content
      const filterResult = filterInappropriateContent(nativeScript);
      
      // Apply advanced filters (P3)
      const passesAdvancedFilters = applyAdvancedFilters(nativeScript, criteria);

      processedNames.push({
        id: nameId,
        requestId,
        nativeScript,
        romanization,
        romanizationPlain,
        reason: rawName.reason || '', // 保存LLM生成的推荐理由
        gender: criteria.gender,
        isFiltered: filterResult.isFiltered || !passesAdvancedFilters,
        filterReason: filterResult.reason || (!passesAdvancedFilters ? 'Does not match advanced criteria' : null),
        displayOrder: rawName.displayOrder
      });
    }

    // Deduplicate
    return deduplicateNames(processedNames);
  }

  /**
   * Regenerate names with same criteria
   * @param {string} previousRequestId - Previous request ID
   * @returns {Promise<Object>} { requestId: string, names: Array }
   */
  async regenerateNames(previousRequestId) {
    // Get previous request
    const requests = databaseService.query(
      'SELECT criteria_json FROM generation_requests WHERE id = ?',
      [previousRequestId]
    );

    if (requests.length === 0) {
      throw new Error('Previous request not found');
    }

    const criteria = JSON.parse(requests[0].criteria_json);
    
    // Generate new names with same criteria
    return this.generateNames(criteria);
  }

  /**
   * Get generation history
   * @param {number} limit - Maximum number of requests to return
   * @returns {Array} Array of generation requests
   */
  getHistory(limit = 10) {
    return databaseService.query(
      `SELECT id, timestamp, criteria_json, status, response_time_ms 
       FROM generation_requests 
       ORDER BY timestamp DESC 
       LIMIT ?`,
      [limit]
    );
  }

  /**
   * Generate a unique ID
   * @returns {string}
   */
  generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Export singleton instance
export const nameGeneratorService = new NameGeneratorService();
