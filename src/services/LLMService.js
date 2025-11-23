/**
 * LLMService - Integration with Large Language Model APIs
 */

import { isValidApiKey } from '../utils/validation.js';

class LLMService {
  constructor() {
    this.provider = import.meta.env.VITE_LLM_PROVIDER || 'openai';
    this.apiKey = import.meta.env.VITE_LLM_API_KEY || '';
    this.model = import.meta.env.VITE_LLM_MODEL || 'gpt-4';
    this.apiUrl = import.meta.env.VITE_LLM_API_URL || 'https://api.openai.com/v1/chat/completions';
    this.timeout = parseInt(import.meta.env.VITE_REQUEST_TIMEOUT_MS || '10000');
  }

  /**
   * Generate names using LLM
   * @param {Object} criteria - Name generation criteria
   * @returns {Promise<Object>} { names: Array, promptText: string, responseTime: number }
   */
  async generateNames(criteria) {
    if (!this.apiKey || !isValidApiKey(this.apiKey)) {
      throw new Error('Invalid or missing API key. Please set VITE_LLM_API_KEY in .env file');
    }

    const startTime = Date.now();
    const promptText = this.buildPrompt(criteria);

    try {
      console.log('Calling LLM with prompt:', promptText);
      const response = await this.callLLM(promptText);
      console.log('LLM raw response:', response);
      
      const names = this.parseResponse(response, criteria);
      const responseTime = Date.now() - startTime;

      return {
        names,
        promptText,
        responseTime
      };
    } catch (error) {
      console.error('LLM API error:', error);
      console.error('Full error details:', JSON.stringify(error, null, 2));
      throw new Error(`Failed to generate names: ${error.message}`);
    }
  }

  /**
   * Build prompt for LLM
   * @param {Object} criteria - Name generation criteria
   * @returns {string}
   */
  buildPrompt(criteria) {
    const maxNames = parseInt(import.meta.env.VITE_MAX_NAMES_PER_REQUEST || '10');
    
    let prompt = `Generate ${maxNames} Chinese names based on the following criteria:\n\n`;
    prompt += `Gender: ${criteria.gender}\n`;
    prompt += `Culture: ${criteria.culture}\n`;
    
    if (criteria.surname) {
      prompt += `Surname (REQUIRED): ${criteria.surname}\n`;
    }

    if (criteria.expectations) {
      prompt += `User's expectations for the name: ${criteria.expectations}\n`;
      prompt += `Please generate names that reflect these desired meanings or characteristics.\n`;
    }

    if (criteria.style) {
      prompt += `Style: ${criteria.style}\n`;
    }

    if (criteria.excludedCharacters && criteria.excludedCharacters.length > 0) {
      prompt += `Avoid these characters: ${criteria.excludedCharacters.join(', ')}\n`;
    }

    if (criteria.strokeCountMin || criteria.strokeCountMax) {
      prompt += `Total stroke count: `;
      if (criteria.strokeCountMin) prompt += `minimum ${criteria.strokeCountMin}`;
      if (criteria.strokeCountMin && criteria.strokeCountMax) prompt += `, `;
      if (criteria.strokeCountMax) prompt += `maximum ${criteria.strokeCountMax}`;
      prompt += `\n`;
    }

    prompt += `\nRequirements:\n`;
    if (criteria.surname) {
      prompt += `1. MUST use the surname "${criteria.surname}" for ALL names\n`;
      prompt += `2. Each name should be 2-3 Chinese characters (${criteria.surname} + 1-2 character given name)\n`;
      if (criteria.expectations) {
        prompt += `3. Names MUST incorporate the user's expectations: ${criteria.expectations}\n`;
        prompt += `4. Names should be culturally appropriate and meaningful\n`;
      } else {
        prompt += `3. Names should be culturally appropriate and meaningful\n`;
      }
    } else {
      prompt += `1. Each name should be 2-3 Chinese characters (surname + given name)\n`;
      if (criteria.expectations) {
        prompt += `2. Names MUST incorporate the user's expectations: ${criteria.expectations}\n`;
        prompt += `3. Names should be culturally appropriate and meaningful\n`;
      } else {
        prompt += `2. Names should be culturally appropriate and meaningful\n`;
      }
    }
    prompt += `3. Provide diverse suggestions\n`;
    prompt += `4. Avoid offensive or inauspicious characters\n`;
    prompt += `5. Consider modern naming trends for Chinese names\n\n`;

    prompt += `Please respond with a JSON array of objects, each containing:\n`;
    prompt += `- "name": the Chinese characters\n`;
    prompt += `- "reason": brief explanation in CHINESE of the name's meaning and significance\n\n`;

    prompt += `Example format:\n`;
    prompt += `[\n`;
    if (criteria.expectations) {
      prompt += `  {"name": "张慧", "reason": "慧字代表智慧和聪明，符合您对智慧的期望"},\n`;
      prompt += `  {"name": "李安", "reason": "安字寓意平安健康，体现了对安全和健康的祝福"}\n`;
    } else {
      prompt += `  {"name": "张伟", "reason": "伟字寓意伟大、雄伟，是常见且吉祥的名字"},\n`;
      prompt += `  {"name": "李娜", "reason": "娜字代表优雅、婀娜，适合女性"}\n`;
    }
    prompt += `]\n`;

    return prompt;
  }

  /**
   * Call LLM API
   * @param {string} prompt - The prompt text
   * @returns {Promise<string>} LLM response text
   */
  async callLLM(prompt) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      let response;

      if (this.provider === 'openai' || this.provider === 'deepseek') {
        // OpenAI and DeepSeek use the same API format
        response = await fetch(this.apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`
          },
          body: JSON.stringify({
            model: this.model,
            messages: [
              {
                role: 'system',
                content: 'You are a helpful assistant that generates culturally appropriate Chinese names. Always respond with valid JSON. All explanations (reason field) must be in Chinese.'
              },
              {
                role: 'user',
                content: prompt
              }
            ],
            temperature: 0.8,
            max_tokens: 1000
          }),
          signal: controller.signal
        });
      } else if (this.provider === 'anthropic') {
        response = await fetch(this.apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01'
          },
          body: JSON.stringify({
            model: this.model,
            max_tokens: 1000,
            messages: [
              {
                role: 'user',
                content: prompt
              }
            ]
          }),
          signal: controller.signal
        });
      } else {
        throw new Error(`Unsupported LLM provider: ${this.provider}`);
      }

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API error response:', errorData);
        throw new Error(errorData.error?.message || `API request failed: ${response.status}`);
      }

      const data = await response.json();
      console.log('Full API response:', JSON.stringify(data, null, 2));
      
      // Extract content based on provider
      if (this.provider === 'openai' || this.provider === 'deepseek') {
        // DeepSeek Reasoner puts content in reasoning_content field
        const content = data.choices?.[0]?.message?.content || 
                       data.choices?.[0]?.message?.reasoning_content || '';
        console.log('Extracted content:', content);
        return content;
      } else if (this.provider === 'anthropic') {
        const content = data.content?.[0]?.text;
        console.log('Extracted content:', content);
        return content || '';
      }

      throw new Error('Unexpected API response format');
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error('Request timeout - LLM took too long to respond');
      }
      throw error;
    }
  }

  /**
   * Parse LLM response into structured name objects
   * @param {string} responseText - LLM response text
   * @param {Object} criteria - Original criteria
   * @returns {Array} Array of name objects
   */
  parseResponse(responseText, criteria) {
    console.log('Parsing LLM response:', responseText);
    
    try {
      // Try to extract JSON from response
      let jsonText = responseText.trim();
      
      // Handle markdown code blocks
      const codeBlockMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (codeBlockMatch) {
        jsonText = codeBlockMatch[1];
      }

      // Find JSON array in text
      const arrayMatch = jsonText.match(/\[[\s\S]*\]/);
      if (arrayMatch) {
        jsonText = arrayMatch[0];
      }

      const parsed = JSON.parse(jsonText);

      if (!Array.isArray(parsed)) {
        throw new Error('Response is not an array');
      }

      const names = parsed.map((item, index) => ({
        name: item.name || item.chinese || item.characters || '',
        reason: item.reason || item.meaning || item.explanation || '',
        displayOrder: index + 1
      })).filter(item => item.name); // Filter out invalid entries
      
      if (names.length > 0) {
        console.log('Parsed names from JSON:', names);
        return names;
      }
      throw new Error('No valid names in JSON');

    } catch (error) {
      console.log('JSON parsing failed, trying fallback extraction');
      
      // Fallback 1: Extract names from numbered list format like "1. 王婷"
      const listMatches = responseText.matchAll(/\d+\.\s*([\u4e00-\u9fff]{2,4})/g);
      const listNames = Array.from(listMatches).map(match => match[1]);
      
      if (listNames.length > 0) {
        const names = listNames.slice(0, 10).map((name, index) => ({
          name,
          reason: 'Extracted from response',
          displayOrder: index + 1
        }));
        console.log('Fallback: extracted from numbered list:', names);
        return names;
      }
      
      // Fallback 2: Extract any Chinese character sequences
      const chineseNameRegex = /[\u4e00-\u9fff]{2,4}/g;
      const matches = responseText.match(chineseNameRegex) || [];
      
      console.log('Fallback: extracted Chinese characters:', matches);
      
      if (matches.length > 0) {
        const names = matches.slice(0, 10).map((name, index) => ({
          name,
          reason: 'Extracted from response',
          displayOrder: index + 1
        }));
        console.log('Fallback names:', names);
        return names;
      }

      throw new Error('Could not parse names from LLM response');
    }
  }

  /**
   * Test API connection
   * @returns {Promise<boolean>}
   */
  async testConnection() {
    try {
      const result = await this.generateNames({
        gender: 'male',
        culture: 'chinese'
      });
      return result.names.length > 0;
    } catch (error) {
      console.error('API test failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const llmService = new LLMService();
