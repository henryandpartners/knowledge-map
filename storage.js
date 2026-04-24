/**
 * Storage Module
 * Handles data persistence with LocalStorage and JSON export/import
 */

class KnowledgeStorage {
  constructor() {
    this.STORAGE_KEY = 'research-knowledge-map';
    this.nodes = [];
    this.links = [];
    this.load();
  }

  /**
   * Load data from LocalStorage
   */
  load() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        this.nodes = parsed.nodes || [];
        this.links = parsed.links || [];
        console.log(`📦 Loaded ${this.nodes.length} nodes from storage`);
      } else {
        // Initialize with sample data
        this.initializeSampleData();
      }
    } catch (error) {
      console.error('❌ Error loading from storage:', error);
      this.nodes = [];
      this.links = [];
    }
    return this;
  }

  /**
   * Save data to LocalStorage
   */
  save() {
    try {
      const data = {
        nodes: this.nodes,
        links: this.links,
        lastUpdated: new Date().toISOString()
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
      console.log(`💾 Saved ${this.nodes.length} nodes to storage`);
    } catch (error) {
      console.error('❌ Error saving to storage:', error);
    }
    return this;
  }

  /**
   * Initialize with sample research data
   */
  initializeSampleData() {
    this.nodes = [
      {
        id: this.generateId(),
        title: 'Organ-on-Chip',
        description: 'Microfluidic cell culture devices that simulate human organ functions',
        category: 'research',
        tags: ['microfluidics', 'bioengineering', 'cell-culture'],
        content: 'Organ-on-chip technology uses microfluidics to create artificial microenvironments that mimic human organ physiology. Key applications include drug testing, disease modeling, and personalized medicine.',
        sources: ['https://www.nature.com/articles/s41578-021-00364-5'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: this.generateId(),
        title: 'Brain Organoids',
        description: '3D cultures of neural cells that model brain development',
        category: 'research',
        tags: ['neuroscience', 'stem-cells', 'development'],
        content: 'Brain organoids are self-organizing 3D tissues derived from human pluripotent stem cells. They provide unprecedented opportunities to study human brain development and neurological disorders.',
        sources: ['https://www.science.org/doi/10.1126/science.aaw0063'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: this.generateId(),
        title: 'DNA Data Storage',
        description: 'Using DNA molecules to store digital information',
        category: 'concept',
        tags: ['synthetic-biology', 'data-storage', 'encoding'],
        content: 'DNA data storage encodes binary data into synthetic DNA sequences. Offers extreme density (exabytes per gram) and longevity (thousands of years).',
        sources: ['https://www.nature.com/articles/nature25957'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: this.generateId(),
        title: 'NYUAD CGSB',
        description: 'NYU Abu Dhabi Center for Genomics and Systems Biology',
        category: 'place',
        tags: ['institution', 'research-center', 'abu-dhabi'],
        content: 'Research center focused on genomics, systems biology, and computational biology. Home to various bioart and biotechnology research projects.',
        sources: ['https://nyuad.nyu.edu/en/research/centers-labs-and-groups/center-for-genomics-and-systems-biology.html'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: this.generateId(),
        title: 'Living Relic',
        description: 'Bioart project exploring long-term maintenance of living tissues as cultural artifacts',
        category: 'concept',
        tags: ['bioart', 'preservation', 'living-archives'],
        content: 'Living Relic proposes maintaining human cell cultures as living archives, challenging notions of preservation, memory, and biological continuity. Combines organ-on-chip technology with philosophical inquiry into what we preserve and why.',
        sources: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: this.generateId(),
        title: 'Vercel',
        description: 'Cloud platform for static sites and serverless functions',
        category: 'tool',
        tags: ['deployment', 'hosting', 'jamstack'],
        content: 'Vercel provides instant deployment from Git, global CDN, serverless functions, and automatic SSL. Perfect for hosting interactive web applications.',
        sources: ['https://vercel.com'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: this.generateId(),
        title: 'D3.js',
        description: 'JavaScript library for data visualization',
        category: 'tool',
        tags: ['visualization', 'javascript', 'graphs'],
        content: 'D3 (Data-Driven Documents) binds data to DOM elements and applies transformations for creating dynamic, interactive data visualizations in web browsers.',
        sources: ['https://d3js.org'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: this.generateId(),
        title: 'OSV Fellowship',
        description: 'Open Source Ventures fellowship for builders',
        category: 'event',
        tags: ['funding', 'fellowship', 'deadline'],
        content: 'Up to $100k, 12 months, 0% equity. Supports open source projects, tools, and infrastructure. Deadline: April 30, 2026.',
        sources: ['https://forms.osv.llc/fellowships2026'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    // Create links between related nodes
    this.links = [
      { source: this.nodes[0].id, target: this.nodes[1].id }, // Organ-on-Chip ↔ Brain Organoids
      { source: this.nodes[0].id, target: this.nodes[4].id }, // Organ-on-Chip ↔ Living Relic
      { source: this.nodes[1].id, target: this.nodes[4].id }, // Brain Organoids ↔ Living Relic
      { source: this.nodes[2].id, target: this.nodes[4].id }, // DNA Storage ↔ Living Relic
      { source: this.nodes[3].id, target: this.nodes[4].id }, // NYUAD CGSB ↔ Living Relic
      { source: this.nodes[5].id, target: this.nodes[6].id }, // Vercel ↔ D3.js
      { source: this.nodes[6].id, target: this.nodes[0].id }, // D3.js ↔ Organ-on-Chip (visualization)
      { source: this.nodes[7].id, target: this.nodes[4].id }  // OSV ↔ Living Relic (funding)
    ];

    this.save();
    console.log('🌱 Initialized with sample data');
  }

  /**
   * Generate unique ID
   */
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  /**
   * Get all nodes
   */
  getNodes() {
    return this.nodes;
  }

  /**
   * Get all links
   */
  getLinks() {
    return this.links;
  }

  /**
   * Get node by ID
   */
  getNodeById(id) {
    return this.nodes.find(n => n.id === id);
  }

  /**
   * Add new node
   */
  addNode(node) {
    const newNode = {
      id: this.generateId(),
      ...node,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.nodes.push(newNode);
    this.save();
    return newNode;
  }

  /**
   * Update existing node
   */
  updateNode(id, updates) {
    const index = this.nodes.findIndex(n => n.id === id);
    if (index !== -1) {
      this.nodes[index] = {
        ...this.nodes[index],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      this.save();
      return this.nodes[index];
    }
    return null;
  }

  /**
   * Delete node
   */
  deleteNode(id) {
    const index = this.nodes.findIndex(n => n.id === id);
    if (index !== -1) {
      // Remove associated links
      this.links = this.links.filter(l => l.source !== id && l.target !== id);
      // Remove node
      this.nodes.splice(index, 1);
      this.save();
      return true;
    }
    return false;
  }

  /**
   * Add link between nodes
   */
  addLink(sourceId, targetId) {
    // Check if link already exists
    const exists = this.links.some(
      l => (l.source === sourceId && l.target === targetId) ||
           (l.source === targetId && l.target === sourceId)
    );
    if (!exists) {
      this.links.push({ source: sourceId, target: targetId });
      this.save();
      return true;
    }
    return false;
  }

  /**
   * Remove link
   */
  removeLink(sourceId, targetId) {
    const index = this.links.findIndex(
      l => (l.source === sourceId && l.target === targetId) ||
           (l.source === targetId && l.target === sourceId)
    );
    if (index !== -1) {
      this.links.splice(index, 1);
      this.save();
      return true;
    }
    return false;
  }

  /**
   * Get connected nodes
   */
  getConnectedNodes(nodeId) {
    const connected = [];
    this.links.forEach(link => {
      if (link.source === nodeId) {
        connected.push(this.getNodeById(link.target));
      } else if (link.target === nodeId) {
        connected.push(this.getNodeById(link.source));
      }
    });
    return connected.filter(n => n !== null);
  }

  /**
   * Search nodes
   */
  search(query) {
    const q = query.toLowerCase();
    return this.nodes.filter(n => 
      n.title.toLowerCase().includes(q) ||
      n.description.toLowerCase().includes(q) ||
      n.tags.some(t => t.toLowerCase().includes(q)) ||
      n.content.toLowerCase().includes(q)
    );
  }

  /**
   * Filter by category
   */
  filterByCategory(categories) {
    return this.nodes.filter(n => categories.includes(n.category));
  }

  /**
   * Export to JSON
   */
  exportJSON() {
    return JSON.stringify({
      nodes: this.nodes,
      links: this.links,
      exportedAt: new Date().toISOString()
    }, null, 2);
  }

  /**
   * Import from JSON
   */
  importJSON(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (data.nodes && data.links) {
        this.nodes = data.nodes;
        this.links = data.links;
        this.save();
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ Import error:', error);
      return false;
    }
  }

  /**
   * Export to Obsidian-compatible Markdown
   */
  exportObsidian() {
    let markdown = '# Research Knowledge Map\n\n';
    markdown += `Exported: ${new Date().toISOString()}\n\n`;
    markdown += `Total Nodes: ${this.nodes.length}\n`;
    markdown += `Total Links: ${this.links.length}\n\n`;
    markdown += '---\n\n';

    // Create node map for wikilinks
    const nodeMap = new Map();
    this.nodes.forEach(n => {
      const slug = n.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      nodeMap.set(n.id, { title: n.title, slug });
    });

    // Export each node as a section
    this.nodes.forEach(node => {
      markdown += `## ${node.title}\n\n`;
      markdown += `**Category:** ${node.category}\n\n`;
      markdown += `**Tags:** ${node.tags.map(t => `#${t}`).join(' ')}\n\n`;
      markdown += `**Description:** ${node.description}\n\n`;
      markdown += `**Content:**\n\n${node.content}\n\n`;
      
      if (node.sources && node.sources.length > 0) {
        markdown += `**Sources:**\n`;
        node.sources.forEach((source, i) => {
          markdown += `${i + 1}. ${source}\n`;
        });
        markdown += '\n';
      }

      // Add wikilinks to connected nodes
      const connected = this.getConnectedNodes(node.id);
      if (connected.length > 0) {
        markdown += `**Connections:**\n\n`;
        connected.forEach(c => {
          const slug = c.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          markdown += `- [[${slug}|${c.title}]]\n`;
        });
        markdown += '\n';
      }

      markdown += '---\n\n';
    });

    return markdown;
  }

  /**
   * Get statistics
   */
  getStats() {
    const categoryCount = {};
    this.nodes.forEach(n => {
      categoryCount[n.category] = (categoryCount[n.category] || 0) + 1;
    });

    return {
      totalNodes: this.nodes.length,
      totalLinks: this.links.length,
      categories: Object.keys(categoryCount).length,
      categoryBreakdown: categoryCount
    };
  }
}

// Export for use in other modules
window.KnowledgeStorage = KnowledgeStorage;
