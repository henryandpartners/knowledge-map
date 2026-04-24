/**
 * AI Correlation Module
 * Analyzes topics and suggests connections using AI
 */

class AICorrelation {
  constructor() {
    this.apiKey = null;
    this.provider = 'openai'; // 'openai' or 'dashscope' (Qwen)
    this.model = 'gpt-4o-mini'; // or 'qwen-turbo' for DashScope
  }

  /**
   * Set API key
   */
  setApiKey(key, provider = 'openai') {
    this.apiKey = key;
    this.provider = provider;
    
    if (provider === 'dashscope') {
      this.model = 'qwen-turbo';
    }
    
    // Save to localStorage
    localStorage.setItem('ai-api-key', key);
    localStorage.setItem('ai-provider', provider);
  }

  /**
   * Load API key from storage
   */
  loadApiKey() {
    this.apiKey = localStorage.getItem('ai-api-key');
    this.provider = localStorage.getItem('ai-provider') || 'openai';
    return !!this.apiKey;
  }

  /**
   * Analyze all nodes and suggest connections
   */
  async suggestConnections(nodes) {
    if (!this.apiKey) {
      throw new Error('API key not set. Please configure in Settings.');
    }

    // Prepare node data for AI
    const nodeSummaries = nodes.map(n => ({
      id: n.id,
      title: n.title,
      description: n.description,
      category: n.category,
      tags: n.tags,
      content: n.content?.substring(0, 500) // Limit content length
    }));

    // Create prompt
    const prompt = this.buildCorrelationPrompt(nodeSummaries);

    // Call AI API
    const response = await this.callAI(prompt);

    // Parse suggestions
    const suggestions = this.parseSuggestions(response, nodes);

    return suggestions;
  }

  /**
   * Build prompt for AI analysis
   */
  buildCorrelationPrompt(nodes) {
    const nodeList = nodes.map((n, i) => 
      `${i + 1}. **${n.title}** (${n.category})\n` +
      `   Description: ${n.description}\n` +
      `   Tags: ${n.tags.join(', ')}\n` +
      `   Content: ${n.content}\n`
    ).join('\n');

    return `You are a research knowledge graph assistant. Analyze these research topics and suggest meaningful connections between them.

## Research Topics:

${nodeList}

## Task:

Identify non-obvious but meaningful connections between these topics. Look for:
1. **Methodological links** - similar techniques or approaches
2. **Conceptual links** - shared theories or frameworks
3. **Application links** - how one enables or enhances the other
4. **Temporal links** - sequential or dependent relationships
5. **Domain bridges** - connections across different fields

## Output Format:

Return ONLY a JSON array of suggested connections. Each suggestion should have:
- sourceId: the ID of the source node
- targetId: the ID of the target node
- reason: brief explanation of the connection (1-2 sentences)
- strength: "strong", "medium", or "weak"
- type: "methodological", "conceptual", "application", "temporal", or "domain"

Example output:
[
  {
    "sourceId": "abc123",
    "targetId": "def456",
    "reason": "Both use microfluidic techniques for biological systems",
    "strength": "strong",
    "type": "methodological"
  }
]

Analyze the topics above and return your suggestions as a JSON array only. No other text.`;
  }

  /**
   * Call AI API (OpenAI or DashScope)
   */
  async callAI(prompt) {
    if (this.provider === 'openai') {
      return await this.callOpenAI(prompt);
    } else if (this.provider === 'dashscope') {
      return await this.callDashScope(prompt);
    }
    throw new Error('Unknown AI provider: ' + this.provider);
  }

  /**
   * Call OpenAI API
   */
  async callOpenAI(prompt) {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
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
            content: 'You are a research knowledge graph assistant. Return only JSON.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message || response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  }

  /**
   * Call DashScope API (Qwen/Alibaba)
   */
  async callDashScope(prompt) {
    const response = await fetch('https://dashscope-intl.aliyuncs.com/api/v1/services/aigc/text-generation/generation', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: this.model,
        input: {
          messages: [
            {
              role: 'system',
              content: 'You are a research knowledge graph assistant. Return only JSON.'
            },
            {
              role: 'user',
              content: prompt
            }
          ]
        },
        parameters: {
          temperature: 0.7,
          max_tokens: 2000
        }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`DashScope API error: ${error.message || response.statusText}`);
    }

    const data = await response.json();
    return data.output?.text || data.output?.choices?.[0]?.message?.content || '';
  }

  /**
   * Parse AI suggestions
   */
  parseSuggestions(aiResponse, nodes) {
    try {
      // Extract JSON from response (in case there's extra text)
      const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error('No JSON array found in response');
      }

      const suggestions = JSON.parse(jsonMatch[0]);

      // Validate and enrich suggestions
      const nodeMap = new Map(nodes.map(n => [n.id, n]));
      const validSuggestions = [];

      suggestions.forEach(s => {
        // Check if nodes exist
        if (!nodeMap.has(s.sourceId) || !nodeMap.has(s.targetId)) {
          return;
        }

        // Check if connection already exists
        const sourceNode = nodeMap.get(s.sourceId);
        const targetNode = nodeMap.get(s.targetId);

        validSuggestions.push({
          ...s,
          sourceNode,
          targetNode,
          id: `suggestion-${s.sourceId}-${s.targetId}`
        });
      });

      return validSuggestions;
    } catch (error) {
      console.error('Error parsing AI suggestions:', error);
      console.error('Raw response:', aiResponse);
      throw new Error('Failed to parse AI suggestions. Please try again.');
    }
  }

  /**
   * Suggest tags for a new node
   */
  async suggestTags(title, description, content) {
    if (!this.apiKey) return [];

    const prompt = `Suggest 5-10 relevant tags for this research topic. Return ONLY a JSON array of strings.

Title: ${title}
Description: ${description}
Content: ${content?.substring(0, 500)}

Example output: ["tag1", "tag2", "tag3"]`;

    try {
      const response = await this.callAI(prompt);
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (error) {
      console.error('Error suggesting tags:', error);
    }

    return [];
  }

  /**
   * Suggest category for a new node
   */
  async suggestCategory(title, description) {
    if (!this.apiKey) return 'concept';

    const categories = ['research', 'tool', 'concept', 'person', 'place', 'event'];

    const prompt = `Categorize this research topic into ONE of these categories: ${categories.join(', ')}. Return ONLY the category name.

Title: ${title}
Description: ${description}

Category:`;

    try {
      const response = await this.callAI(prompt);
      const category = response.trim().toLowerCase();
      if (categories.includes(category)) {
        return category;
      }
    } catch (error) {
      console.error('Error suggesting category:', error);
    }

    return 'concept';
  }

  /**
   * Get connection strength explanation
   */
  async explainConnection(node1, node2) {
    if (!this.apiKey) return null;

    const prompt = `Explain the connection between these two research topics in 1-2 sentences.

Topic 1: ${node1.title}
${node1.description}
Tags: ${node1.tags.join(', ')}

Topic 2: ${node2.title}
${node2.description}
Tags: ${node2.tags.join(', ')}

Explain how they might be connected:`;

    try {
      const response = await this.callAI(prompt);
      return response.trim();
    } catch (error) {
      console.error('Error explaining connection:', error);
    }

    return null;
  }
}

// Export for use in other modules
window.AICorrelation = AICorrelation;
