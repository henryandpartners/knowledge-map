/**
 * Main Application
 * Ties together storage, graph, and UI
 */

class KnowledgeApp {
  constructor() {
    this.storage = null;
    this.graph = null;
    this.ai = null;
    this.currentFilters = ['research', 'tool', 'concept', 'person', 'place', 'event'];
    this.pendingSuggestions = [];
    this.init();
  }

  /**
   * Initialize application
   */
  init() {
    console.log('🧠 Research Knowledge Map initializing...');

    // Initialize storage
    this.storage = new KnowledgeStorage();

    // Initialize AI correlation
    this.ai = new AICorrelation();
    this.ai.loadApiKey();

    // Initialize graph
    this.graph = new KnowledgeGraph('graphContainer', this.storage);

    // Make app accessible globally for graph callbacks
    window.app = this;

    // Setup UI
    this.setupEventListeners();
    this.updateNodeList();
    this.updateStatistics();
    this.updateNodeCount();
    this.updateApiKeyStatus();

    console.log('✅ Application ready');
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Add node button
    document.getElementById('addNodeBtn').addEventListener('click', () => this.openNodeModal());

    // AI suggest button
    document.getElementById('aiSuggestBtn').addEventListener('click', () => this.openAISuggestions());

    // Settings button
    document.getElementById('settingsBtn').addEventListener('click', () => this.openSettings());

    // Export button
    document.getElementById('exportBtn').addEventListener('click', () => this.exportData());

    // Import button
    document.getElementById('importBtn').addEventListener('click', () => {
      document.getElementById('importFile').click();
    });
    document.getElementById('importFile').addEventListener('change', (e) => this.importData(e));

    // Search
    document.getElementById('searchInput').addEventListener('input', (e) => {
      this.search(e.target.value);
    });

    // Category filters
    document.querySelectorAll('#filterList input[type="checkbox"]').forEach(checkbox => {
      checkbox.addEventListener('change', () => this.updateFilters());
    });

    // Graph controls
    document.getElementById('zoomInBtn').addEventListener('click', () => this.graph.zoomIn());
    document.getElementById('zoomOutBtn').addEventListener('click', () => this.graph.zoomOut());
    document.getElementById('resetViewBtn').addEventListener('click', () => this.graph.resetView());
    document.getElementById('fullscreenBtn').addEventListener('click', () => this.toggleFullscreen());

    // Node modal
    document.getElementById('modalClose').addEventListener('click', () => this.closeNodeModal());
    document.getElementById('cancelBtn').addEventListener('click', () => this.closeNodeModal());
    document.getElementById('modalOverlay')?.addEventListener('click', () => this.closeNodeModal());
    document.getElementById('saveNodeBtn').addEventListener('click', () => this.saveNode());

    // AI suggestions modal
    document.getElementById('aiModalClose').addEventListener('click', () => this.closeAISuggestions());
    document.getElementById('aiCancelBtn').addEventListener('click', () => this.closeAISuggestions());
    document.getElementById('aiAcceptAllBtn').addEventListener('click', () => this.acceptAllSuggestions());

    // Settings modal
    document.getElementById('settingsModalClose').addEventListener('click', () => this.closeSettings());
    document.getElementById('saveAiSettingsBtn').addEventListener('click', () => this.saveAiSettings());

    // Detail panel
    document.getElementById('detailClose').addEventListener('click', () => this.closeDetailPanel());

    // Close modals on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeNodeModal();
        this.closeDetailPanel();
        this.closeAISuggestions();
        this.closeSettings();
      }
    });

    // Form submit
    document.getElementById('nodeForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveNode();
    });
  }

  /**
   * Update node list in sidebar
   */
  updateNodeList() {
    const nodeList = document.getElementById('nodeList');
    const nodes = this.storage.getNodes();
    
    nodeList.innerHTML = nodes.map(node => `
      <div class="node-item" data-id="${node.id}">
        <span class="node-item-color" style="background: ${this.getColor(node.category)}"></span>
        <span class="node-item-title">${node.title}</span>
      </div>
    `).join('');

    // Add click listeners
    nodeList.querySelectorAll('.node-item').forEach(item => {
      item.addEventListener('click', () => {
        const nodeId = item.dataset.id;
        const node = this.storage.getNodeById(nodeId);
        if (node) {
          this.onNodeSelected(node);
          this.graph.focusOnNode(nodeId);
        }
      });
    });

    // Update badge
    document.getElementById('topicCount').textContent = nodes.length;
  }

  /**
   * Update statistics
   */
  updateStatistics() {
    const stats = this.storage.getStats();
    document.getElementById('statNodes').textContent = stats.totalNodes;
    document.getElementById('statLinks').textContent = stats.totalLinks;
    document.getElementById('statCategories').textContent = stats.categories;
  }

  /**
   * Update node count in header
   */
  updateNodeCount() {
    const count = this.storage.getNodes().length;
    document.getElementById('nodeCount').textContent = `${count} node${count !== 1 ? 's' : ''}`;
  }

  /**
   * Get color for category
   */
  getColor(category) {
    const colors = {
      research: '#5b8ff9',
      tool: '#5ad8a6',
      concept: '#a58aff',
      person: '#fb9f5e',
      place: '#f76874',
      event: '#ffd04b'
    };
    return colors[category] || '#858585';
  }

  /**
   * Handle node selection from graph
   */
  onNodeSelected(node) {
    this.showDetailPanel(node);
  }

  /**
   * Show detail panel
   */
  showDetailPanel(node) {
    const panel = document.getElementById('detailPanel');
    const content = document.getElementById('detailContent');

    const connectedNodes = this.storage.getConnectedNodes(node.id);
    const categoryLabels = {
      research: '🔵 Research',
      tool: '🟢 Tool',
      concept: '🟣 Concept',
      person: '🟠 Person',
      place: '🔴 Place',
      event: '🟡 Event'
    };

    content.innerHTML = `
      <h2 class="detail-title">${node.title}</h2>
      <div class="detail-category">
        <span>${categoryLabels[node.category] || node.category}</span>
      </div>
      
      ${node.description ? `<p class="detail-description">${node.description}</p>` : ''}
      
      <div class="detail-section">
        <h4>Tags</h4>
        <div class="detail-tags">
          ${node.tags.map(tag => `<span class="tag">#${tag}</span>`).join('')}
        </div>
      </div>
      
      <div class="detail-section">
        <h4>Content</h4>
        <div class="detail-content-text">${node.content || 'No content'}</div>
      </div>
      
      ${connectedNodes.length > 0 ? `
        <div class="detail-section">
          <h4>Connected Topics (${connectedNodes.length})</h4>
          <div class="detail-links">
            ${connectedNodes.map(n => `
              <div class="detail-link-item" data-id="${n.id}">
                <span style="color: ${this.getColor(n.category)}">●</span> ${n.title}
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
      
      ${node.sources && node.sources.length > 0 ? `
        <div class="detail-section">
          <h4>Sources</h4>
          <div class="detail-sources">
            ${node.sources.map(source => `
              <a href="${source}" target="_blank" class="detail-source">${source}</a>
            `).join('')}
          </div>
        </div>
      ` : ''}
      
      <div class="detail-meta">
        <div>Created: ${new Date(node.createdAt).toLocaleDateString()}</div>
        <div>Updated: ${new Date(node.updatedAt).toLocaleDateString()}</div>
      </div>
      
      <div style="margin-top: 20px; display: flex; gap: 10px;">
        <button class="btn btn-secondary" onclick="app.editNode('${node.id}')">Edit</button>
        <button class="btn btn-secondary" onclick="app.deleteNode('${node.id}')" style="color: #f44747;">Delete</button>
      </div>
    `;

    // Add click listeners to connected nodes
    content.querySelectorAll('.detail-link-item').forEach(item => {
      item.addEventListener('click', () => {
        const nodeId = item.dataset.id;
        const connectedNode = this.storage.getNodeById(nodeId);
        if (connectedNode) {
          this.showDetailPanel(connectedNode);
          this.graph.focusOnNode(nodeId);
        }
      });
    });

    panel.classList.add('active');
  }

  /**
   * Close detail panel
   */
  closeDetailPanel() {
    document.getElementById('detailPanel').classList.remove('active');
  }

  /**
   * Open node modal (add/edit)
   */
  openNodeModal(nodeId = null) {
    const modal = document.getElementById('nodeModal');
    const form = document.getElementById('nodeForm');
    const modalTitle = document.getElementById('modalTitle');
    const linkSelect = document.getElementById('nodeLinks');

    // Reset form
    form.reset();
    document.getElementById('nodeId').value = '';

    // Populate link select with existing nodes
    const allNodes = this.storage.getNodes();
    linkSelect.innerHTML = allNodes
      .filter(n => n.id !== nodeId) // Exclude current node
      .map(n => `<option value="${n.id}">${n.title}</option>`)
      .join('');

    if (nodeId) {
      // Edit mode
      const node = this.storage.getNodeById(nodeId);
      if (node) {
        modalTitle.textContent = 'Edit Topic';
        document.getElementById('nodeId').value = node.id;
        document.getElementById('nodeTitle').value = node.title;
        document.getElementById('nodeCategory').value = node.category;
        document.getElementById('nodeDescription').value = node.description || '';
        document.getElementById('nodeTags').value = node.tags.join(', ');
        document.getElementById('nodeContent').value = node.content || '';
        document.getElementById('nodeSources').value = (node.sources || []).join('\n');
        
        // Select linked nodes
        const connectedIds = this.storage.getConnectedNodes(node.id).map(n => n.id);
        Array.from(linkSelect.options).forEach(option => {
          option.selected = connectedIds.includes(option.value);
        });
      }
    } else {
      // Add mode
      modalTitle.textContent = 'Add New Topic';
    }

    modal.classList.add('active');
  }

  /**
   * Close node modal
   */
  closeNodeModal() {
    document.getElementById('nodeModal').classList.remove('active');
  }

  /**
   * Save node (add or update)
   */
  saveNode() {
    const id = document.getElementById('nodeId').value;
    const title = document.getElementById('nodeTitle').value.trim();
    const category = document.getElementById('nodeCategory').value;
    const description = document.getElementById('nodeDescription').value.trim();
    const tagsInput = document.getElementById('nodeTags').value.trim();
    const content = document.getElementById('nodeContent').value.trim();
    const sourcesInput = document.getElementById('nodeSources').value.trim();
    const linkSelect = document.getElementById('nodeLinks');

    // Validate
    if (!title) {
      alert('Please enter a title');
      return;
    }

    // Parse tags and sources
    const tags = tagsInput ? tagsInput.split(',').map(t => t.trim()).filter(t => t) : [];
    const sources = sourcesInput ? sourcesInput.split('\n').map(s => s.trim()).filter(s => s) : [];
    const linkedIds = Array.from(linkSelect.selectedOptions).map(o => o.value);

    if (id) {
      // Update existing
      const updated = this.storage.updateNode(id, {
        title,
        category,
        description,
        tags,
        content,
        sources
      });

      // Update links
      this.updateNodeLinks(id, linkedIds);

      if (updated) {
        this.graph.updateNode(updated);
        this.showDetailPanel(updated);
      }
    } else {
      // Add new
      const newNode = this.storage.addNode({
        title,
        category,
        description,
        tags,
        content,
        sources
      });

      // Add links
      linkedIds.forEach(linkedId => {
        this.storage.addLink(newNode.id, linkedId);
      });

      this.graph.addNode(newNode);
    }

    // Refresh UI
    this.updateNodeList();
    this.updateStatistics();
    this.updateNodeCount();
    this.closeNodeModal();
  }

  /**
   * Update node links
   */
  updateNodeLinks(nodeId, newLinkedIds) {
    // Get current links
    const currentConnected = this.storage.getConnectedNodes(nodeId).map(n => n.id);

    // Remove links that are no longer selected
    currentConnected.forEach(id => {
      if (!newLinkedIds.includes(id)) {
        this.storage.removeLink(nodeId, id);
      }
    });

    // Add new links
    newLinkedIds.forEach(id => {
      if (!currentConnected.includes(id)) {
        this.storage.addLink(nodeId, id);
      }
    });

    // Refresh graph links
    this.graph.refresh();
  }

  /**
   * Edit node
   */
  editNode(nodeId) {
    this.openNodeModal(nodeId);
  }

  /**
   * Delete node
   */
  deleteNode(nodeId) {
    if (confirm('Are you sure you want to delete this topic? This will also remove all connections.')) {
      this.storage.deleteNode(nodeId);
      this.graph.deleteNode(nodeId);
      this.closeDetailPanel();
      this.updateNodeList();
      this.updateStatistics();
      this.updateNodeCount();
    }
  }

  /**
   * Search nodes
   */
  search(query) {
    if (!query) {
      this.graph.refresh();
      return;
    }

    const results = this.storage.search(query);
    const resultIds = results.map(n => n.id);
    this.graph.highlightNodes(resultIds);
  }

  /**
   * Update category filters
   */
  updateFilters() {
    const checkboxes = document.querySelectorAll('#filterList input[type="checkbox"]:checked');
    this.currentFilters = Array.from(checkboxes).map(cb => cb.value);
    this.graph.filterByCategories(this.currentFilters);
    this.updateNodeList();
  }

  /**
   * Export data
   */
  exportData() {
    const format = prompt('Export format:\n1 = JSON\n2 = Markdown (Obsidian)', '1');
    
    if (format === '1') {
      // JSON export
      const json = this.storage.exportJSON();
      this.downloadFile(json, 'knowledge-map.json', 'application/json');
    } else if (format === '2') {
      // Markdown export
      const md = this.storage.exportObsidian();
      this.downloadFile(md, 'knowledge-map.md', 'text/markdown');
    }
  }

  /**
   * Import data
   */
  importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const success = this.storage.importJSON(e.target.result);
      if (success) {
        this.graph.refresh();
        this.updateNodeList();
        this.updateStatistics();
        this.updateNodeCount();
        alert('✅ Knowledge base imported successfully!');
      } else {
        alert('❌ Failed to import. Please check the file format.');
      }
    };
    reader.readAsText(file);

    // Reset file input
    event.target.value = '';
  }

  /**
   * Download file
   */
  downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Toggle fullscreen
   */
  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.getElementById('graphContainer').requestFullscreen().catch(err => {
        console.error('Error attempting to enable fullscreen:', err);
      });
    } else {
      document.exitFullscreen();
    }
  }

  /**
   * Open AI suggestions modal
   */
  async openAISuggestions() {
    const modal = document.getElementById('aiSuggestionsModal');
    const statusDiv = document.getElementById('aiStatus');
    const suggestionsList = document.getElementById('suggestionsList');
    const acceptAllBtn = document.getElementById('aiAcceptAllBtn');

    // Show loading state
    statusDiv.style.display = 'block';
    suggestionsList.style.display = 'none';
    acceptAllBtn.style.display = 'none';
    modal.classList.add('active');

    // Check if API key is set
    if (!this.ai.apiKey) {
      statusDiv.innerHTML = `
        <div class="suggestion-empty">
          <p style="font-size: 48px; margin-bottom: 16px;">🔑</p>
          <h3>API Key Required</h3>
          <p>Please configure your AI API key in Settings first.</p>
          <button class="btn btn-primary" onclick="app.openSettings()" style="margin-top: 16px;">
            ⚙️ Open Settings
          </button>
        </div>
      `;
      return;
    }

    try {
      // Get all nodes
      const nodes = this.storage.getNodes();

      if (nodes.length < 2) {
        statusDiv.innerHTML = `
          <div class="suggestion-empty">
            <p style="font-size: 48px; margin-bottom: 16px;">📊</p>
            <h3>Not Enough Data</h3>
            <p>Add at least 2 topics to get AI suggestions.</p>
          </div>
        `;
        return;
      }

      // Get AI suggestions
      const suggestions = await this.ai.suggestConnections(nodes);
      this.pendingSuggestions = suggestions;

      if (suggestions.length === 0) {
        statusDiv.innerHTML = `
          <div class="suggestion-empty">
            <p style="font-size: 48px; margin-bottom: 16px;">✨</p>
            <h3>No New Suggestions</h3>
            <p>AI couldn't find any new meaningful connections.</p>
          </div>
        `;
        return;
      }

      // Hide loading, show suggestions
      statusDiv.style.display = 'none';
      suggestionsList.style.display = 'block';
      acceptAllBtn.style.display = 'inline-flex';

      // Render suggestions
      this.renderSuggestions(suggestions);

    } catch (error) {
      console.error('AI suggestion error:', error);
      statusDiv.innerHTML = `
        <div class="suggestion-empty">
          <p style="font-size: 48px; margin-bottom: 16px;">❌</p>
          <h3>Error</h3>
          <p>${error.message}</p>
          <button class="btn btn-secondary" onclick="app.openAISuggestions()" style="margin-top: 16px;">
            🔄 Try Again
          </button>
        </div>
      `;
    }
  }

  /**
   * Render AI suggestions
   */
  renderSuggestions(suggestions) {
    const container = document.getElementById('suggestionsList');
    const typeIcons = {
      methodological: '🔧',
      conceptual: '💡',
      application: '🚀',
      temporal: '⏱️',
      domain: '🌉'
    };

    container.innerHTML = suggestions.map(s => `
      <div class="suggestion-item" data-source="${s.sourceId}" data-target="${s.targetId}">
        <div class="suggestion-icon">${typeIcons[s.type] || '🔗'}</div>
        <div class="suggestion-content">
          <div class="suggestion-header">
            <div class="suggestion-nodes">
              <span>${s.sourceNode.title}</span>
              <span class="suggestion-arrow">→</span>
              <span>${s.targetNode.title}</span>
            </div>
          </div>
          <div class="suggestion-reason">${s.reason}</div>
          <div class="suggestion-meta">
            <span class="suggestion-tag ${s.strength}">${s.strength}</span>
            <span class="suggestion-tag">${s.type}</span>
          </div>
          <div class="suggestion-actions">
            <button class="suggestion-btn accept" onclick="app.acceptSuggestion('${s.sourceId}', '${s.targetId}')">
              ✓ Accept
            </button>
            <button class="suggestion-btn dismiss" onclick="app.dismissSuggestion('${s.sourceId}', '${s.targetId}')">
              ✕ Dismiss
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }

  /**
   * Accept a suggestion
   */
  acceptSuggestion(sourceId, targetId) {
    // Add link
    this.storage.addLink(sourceId, targetId);

    // Refresh graph
    this.graph.refresh();

    // Remove from pending
    this.pendingSuggestions = this.pendingSuggestions.filter(
      s => !(s.sourceId === sourceId && s.targetId === targetId)
    );

    // Remove from UI
    const item = document.querySelector(
      `.suggestion-item[data-source="${sourceId}"][data-target="${targetId}"]`
    );
    if (item) {
      item.style.opacity = '0';
      item.style.transform = 'translateX(20px)';
      setTimeout(() => item.remove(), 300);
    }

    // Update stats
    this.updateStatistics();

    // Check if all accepted
    if (this.pendingSuggestions.length === 0) {
      setTimeout(() => this.closeAISuggestions(), 1000);
    }
  }

  /**
   * Dismiss a suggestion
   */
  dismissSuggestion(sourceId, targetId) {
    // Remove from pending
    this.pendingSuggestions = this.pendingSuggestions.filter(
      s => !(s.sourceId === sourceId && s.targetId === targetId)
    );

    // Remove from UI
    const item = document.querySelector(
      `.suggestion-item[data-source="${sourceId}"][data-target="${targetId}"]`
    );
    if (item) {
      item.style.opacity = '0';
      item.style.transform = 'translateX(20px)';
      setTimeout(() => item.remove(), 300);
    }

    // Check if all dismissed
    if (this.pendingSuggestions.length === 0) {
      setTimeout(() => this.closeAISuggestions(), 1000);
    }
  }

  /**
   * Accept all suggestions
   */
  acceptAllSuggestions() {
    this.pendingSuggestions.forEach(s => {
      this.storage.addLink(s.sourceId, s.targetId);
    });

    this.graph.refresh();
    this.updateStatistics();
    this.closeAISuggestions();
  }

  /**
   * Close AI suggestions modal
   */
  closeAISuggestions() {
    document.getElementById('aiSuggestionsModal').classList.remove('active');
    this.pendingSuggestions = [];
  }

  /**
   * Open settings modal
   */
  openSettings() {
    const modal = document.getElementById('settingsModal');
    const providerSelect = document.getElementById('aiProvider');
    const apiKeyInput = document.getElementById('aiApiKey');

    // Load current settings
    providerSelect.value = this.ai.provider || 'openai';
    apiKeyInput.value = this.ai.apiKey || '';

    this.updateApiKeyStatus();

    modal.classList.add('active');
  }

  /**
   * Close settings modal
   */
  closeSettings() {
    document.getElementById('settingsModal').classList.remove('active');
  }

  /**
   * Save AI settings
   */
  saveAiSettings() {
    const provider = document.getElementById('aiProvider').value;
    const apiKey = document.getElementById('aiApiKey').value.trim();

    if (apiKey) {
      this.ai.setApiKey(apiKey, provider);
      alert('✅ AI settings saved!');
      this.updateApiKeyStatus();
    } else {
      // Clear settings
      localStorage.removeItem('ai-api-key');
      localStorage.removeItem('ai-provider');
      this.ai.apiKey = null;
      alert('⚠️ AI settings cleared');
      this.updateApiKeyStatus();
    }
  }

  /**
   * Update API key status display
   */
  updateApiKeyStatus() {
    const statusDiv = document.getElementById('apiKeyStatus');
    if (!statusDiv) return;

    const isConfigured = !!this.ai.apiKey;
    statusDiv.innerHTML = `
      <span class="status-dot ${isConfigured ? 'configured' : ''}"></span>
      <span class="status-text">${isConfigured ? 'Configured' : 'Not configured'}</span>
    `;
  }

  /**
   * Export to Obsidian format
   */
  exportObsidian() {
    const md = this.storage.exportObsidian();
    this.downloadFile(md, 'knowledge-map.md', 'text/markdown');
  }

  /**
   * Auto-export to AI Memory folders (Desktop + Dropbox)
   */
  async autoExportToMemoryFolders() {
    try {
      // Export JSON
      const json = this.storage.exportJSON();
      await this.saveToMemoryFolder('knowledge-map-export.json', json, 'application/json');

      // Export Markdown
      const md = this.storage.exportObsidian();
      await this.saveToMemoryFolder('knowledge-map.md', md, 'text/markdown');

      // Export memory files
      const memoryContent = this.generateMemorySummary();
      await this.saveToMemoryFolder('memory-summary.md', memoryContent, 'text/markdown');

      console.log('✅ Auto-exported to AI Memory folders');
      return true;
    } catch (error) {
      console.error('❌ Auto-export failed:', error);
      return false;
    }
  }

  /**
   * Save file to AI Memory folders (requires user interaction due to browser security)
   */
  async saveToMemoryFolder(filename, content, mimeType) {
    // Note: Browser security prevents direct file system access
    // This creates a download that user can save to the folder
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Generate memory summary for export
   */
  generateMemorySummary() {
    const stats = this.storage.getStats();
    const nodes = this.storage.getNodes();
    const links = this.storage.getLinks();

    let md = '# Memory Summary\n\n';
    md += `Generated: ${new Date().toISOString()}\n\n`;
    md += '---\n\n';

    md += '## Statistics\n\n';
    md += `- **Total Topics:** ${stats.totalNodes}\n`;
    md += `- **Total Connections:** ${stats.totalLinks}\n`;
    md += `- **Categories:** ${stats.categories}\n\n`;

    md += '## Category Breakdown\n\n';
    Object.entries(stats.categoryBreakdown).forEach(([cat, count]) => {
      md += `- ${cat}: ${count}\n`;
    });
    md += '\n';

    md += '---\n\n';
    md += '## All Topics\n\n';

    nodes.forEach(node => {
      md += `### ${node.title}\n\n`;
      md += `**Category:** ${node.category}\n`;
      md += `**Tags:** ${node.tags.join(', ')}\n`;
      md += `**Description:** ${node.description}\n\n`;
      md += `**Content:**\n\n${node.content}\n\n`;

      if (node.sources && node.sources.length > 0) {
        md += '**Sources:**\n';
        node.sources.forEach((source, i) => {
          md += `${i + 1}. ${source}\n`;
        });
        md += '\n';
      }

      const connected = this.storage.getConnectedNodes(node.id);
      if (connected.length > 0) {
        md += `**Connections:** ${connected.map(c => c.title).join(', ')}\n\n`;
      }

      md += '---\n\n';
    });

    return md;
  }

  /**
   * Clear all data
   */
  clearAllData() {
    if (confirm('⚠️ WARNING: This will delete ALL your knowledge graph data. This action cannot be undone!\n\nAre you absolutely sure?')) {
      if (confirm('Seriously, ALL your topics and connections will be lost. Continue?')) {
        localStorage.removeItem(this.storage.STORAGE_KEY);
        location.reload();
      }
    }
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new KnowledgeApp();
});
