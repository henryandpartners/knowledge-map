/**
 * Graph Module
 * D3.js force-directed graph visualization
 */

class KnowledgeGraph {
  constructor(containerId, storage) {
    this.containerId = containerId;
    this.storage = storage;
    this.width = 0;
    this.height = 0;
    this.svg = null;
    this.g = null;
    this.simulation = null;
    this.nodes = [];
    this.links = [];
    this.zoom = null;
    this.selectedNode = null;
    
    // Category colors
    this.colors = {
      research: '#5b8ff9',
      tool: '#5ad8a6',
      concept: '#a58aff',
      person: '#fb9f5e',
      place: '#f76874',
      event: '#ffd04b'
    };

    this.init();
  }

  /**
   * Initialize the graph
   */
  init() {
    const container = document.getElementById(this.containerId);
    this.width = container.clientWidth;
    this.height = container.clientHeight;

    // Create SVG
    this.svg = d3.select(`#${this.containerId}`)
      .append('svg')
      .attr('id', 'graph')
      .attr('width', '100%')
      .attr('height', '100%')
      .attr('viewBox', [0, 0, this.width, this.height]);

    // Add arrow marker for links
    this.svg.append('defs').append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 28)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('fill', '#3c3c3c')
      .attr('d', 'M0,-5L10,0L0,5');

    // Create group for zoom/pan
    this.g = this.svg.append('g');

    // Add zoom behavior
    this.zoom = d3.zoom()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        this.g.attr('transform', event.transform);
      });

    this.svg.call(this.zoom);

    // Handle window resize
    window.addEventListener('resize', () => this.resize());

    // Load data and render
    this.loadData();
  }

  /**
   * Load data from storage
   */
  loadData() {
    this.nodes = this.storage.getNodes();
    this.links = this.storage.getLinks();
    this.render();
  }

  /**
   * Resize graph on window resize
   */
  resize() {
    const container = document.getElementById(this.containerId);
    this.width = container.clientWidth;
    this.height = container.clientHeight;
    this.svg.attr('viewBox', [0, 0, this.width, this.height]);
    this.render();
  }

  /**
   * Render the graph
   */
  render() {
    // Clear existing
    this.g.selectAll('*').remove();

    // Create force simulation
    this.simulation = d3.forceSimulation(this.nodes)
      .force('link', d3.forceLink(this.links)
        .id(d => d.id)
        .distance(150))
      .force('charge', d3.forceManyBody().strength(-500))
      .force('center', d3.forceCenter(this.width / 2, this.height / 2))
      .force('collide', d3.forceCollide().radius(40).iterations(2));

    // Draw links
    const link = this.g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(this.links)
      .join('line')
      .attr('class', 'link')
      .attr('stroke', '#3c3c3c')
      .attr('stroke-width', 1.5);

    // Draw nodes
    const node = this.g.append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(this.nodes)
      .join('g')
      .attr('class', 'node')
      .call(this.drag(this.simulation))
      .on('click', (event, d) => this.onNodeClick(d));

    // Node circles
    node.append('circle')
      .attr('r', 20)
      .attr('fill', d => this.colors[d.category] || '#858585')
      .attr('stroke', '#1e1e1e')
      .attr('stroke-width', 3);

    // Node labels
    node.append('text')
      .attr('dy', 35)
      .attr('text-anchor', 'middle')
      .attr('fill', '#d4d4d4')
      .attr('font-size', '11px')
      .attr('font-weight', '500')
      .text(d => this.truncateText(d.title, 15));

    // Add title tooltip
    node.append('title')
      .text(d => `${d.title}\n${d.description}`);

    // Update positions on simulation tick
    this.simulation.on('tick', () => {
      link
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y);

      node
        .attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // Add highlight on hover
    node.on('mouseover', (event, d) => {
      // Highlight connected nodes
      const connected = this.getConnectedNodeIds(d.id);
      node.select('circle')
        .attr('opacity', n => connected.includes(n.id) || n.id === d.id ? 1 : 0.3);
      link
        .attr('opacity', l => l.source.id === d.id || l.target.id === d.id ? 1 : 0.1);
    });

    node.on('mouseout', () => {
      node.select('circle').attr('opacity', 1);
      link.attr('opacity', 0.6);
    });
  }

  /**
   * Get connected node IDs
   */
  getConnectedNodeIds(nodeId) {
    const connected = [nodeId];
    this.links.forEach(link => {
      if (link.source.id === nodeId) connected.push(link.target.id);
      if (link.target.id === nodeId) connected.push(link.source.id);
    });
    return connected;
  }

  /**
   * Handle node click
   */
  onNodeClick(node) {
    this.selectedNode = node;
    if (window.app && window.app.onNodeSelected) {
      window.app.onNodeSelected(node);
    }
  }

  /**
   * Drag behavior
   */
  drag(simulation) {
    function dragstarted(event) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

    return d3.drag()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended);
  }

  /**
   * Truncate text for labels
   */
  truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 2) + '…';
  }

  /**
   * Zoom in
   */
  zoomIn() {
    this.svg.transition().call(this.zoom.scaleBy, 1.3);
  }

  /**
   * Zoom out
   */
  zoomOut() {
    this.svg.transition().call(this.zoom.scaleBy, 0.7);
  }

  /**
   * Reset view
   */
  resetView() {
    this.svg.transition()
      .duration(750)
      .call(this.zoom.transform, d3.zoomIdentity);
  }

  /**
   * Focus on specific node
   */
  focusOnNode(nodeId) {
    const node = this.nodes.find(n => n.id === nodeId);
    if (!node) return;

    const transform = d3.zoomIdentity
      .translate(this.width / 2, this.height / 2)
      .scale(2)
      .translate(-node.x, -node.y);

    this.svg.transition()
      .duration(750)
      .call(this.zoom.transform, transform);
  }

  /**
   * Filter nodes by category
   */
  filterByCategories(categories) {
    const filteredNodes = this.storage.filterByCategory(categories);
    const nodeIds = new Set(filteredNodes.map(n => n.id));
    
    const filteredLinks = this.links.filter(l => 
      nodeIds.has(l.source) && nodeIds.has(l.target)
    );

    // Update simulation
    this.simulation.nodes(filteredNodes);
    this.simulation.force('link').links(filteredLinks);
    
    // Re-render
    this.render();
  }

  /**
   * Highlight search results
   */
  highlightNodes(nodeIds) {
    const allNodes = this.g.selectAll('.node');
    
    allNodes.select('circle')
      .attr('opacity', d => nodeIds.includes(d.id) ? 1 : 0.2);
  }

  /**
   * Add new node to graph
   */
  addNode(node) {
    this.nodes.push(node);
    this.simulation.nodes(this.nodes);
    this.render();
  }

  /**
   * Update node in graph
   */
  updateNode(node) {
    const index = this.nodes.findIndex(n => n.id === node.id);
    if (index !== -1) {
      this.nodes[index] = node;
      this.simulation.nodes(this.nodes);
      this.render();
    }
  }

  /**
   * Delete node from graph
   */
  deleteNode(nodeId) {
    this.nodes = this.nodes.filter(n => n.id !== nodeId);
    this.links = this.links.filter(l => l.source.id !== nodeId && l.target.id !== nodeId);
    this.simulation.nodes(this.nodes);
    this.simulation.force('link').links(this.links);
    this.render();
  }

  /**
   * Refresh graph data
   */
  refresh() {
    this.loadData();
  }
}

// Export for use in other modules
window.KnowledgeGraph = KnowledgeGraph;
