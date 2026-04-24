# 🚀 Knowledge Map Deployment Guide

## Quick Start (Local Testing)

```bash
# Navigate to project
cd /Users/fathomers/.openclaw/workspace/knowledge-map

# Start local server
python3 -m http.server 8000

# Visit: http://localhost:8000
```

---

## Deploy to Vercel (5 minutes)

### Step 1: Push to GitHub

```bash
cd /Users/fathomers/.openclaw/workspace/knowledge-map

# Initialize git
git init
git add .
git commit -m "Initial commit: Research Knowledge Map"

# Create repo on GitHub (browser)
# Go to: github.com/new
# Name: research-knowledge-map
# Create repository

# Connect and push
git remote add origin https://github.com/YOUR_USERNAME/research-knowledge-map.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy on Vercel

```
1. Go to: vercel.com
2. Login with GitHub
3. Click "Add New..." → "Project"
4. Select: research-knowledge-map
5. Click "Deploy"
6. Wait 30 seconds
7. 🎉 Live URL: https://research-knowledge-map.vercel.app
```

### Step 3: Auto-Deploy

Every `git push` automatically deploys to Vercel!

```bash
# Make changes, commit, push
git add .
git commit -m "Added new research topics"
git push

# Vercel deploys automatically
```

---

## Features

### ✅ Interactive Graph
- Zoom, pan, drag nodes
- Click nodes to view details
- Hover to highlight connections

### ✅ Knowledge Management
- Add/edit/delete topics
- Link related topics
- Categorize by type (Research, Tool, Concept, Person, Place, Event)
- Tag and add sources

### ✅ Search & Filter
- Full-text search
- Filter by category
- Real-time results

### ✅ Data Persistence
- Auto-saves to browser LocalStorage
- Export to JSON
- Export to Markdown (Obsidian-compatible)
- Import existing knowledge bases

### ✅ Obsidian Integration
- Export with `[[wikilinks]]`
- Category frontmatter
- Ready for Obsidian vault import

---

## Sample Data

The app comes pre-loaded with sample research topics:
- Organ-on-Chip
- Brain Organoids
- DNA Data Storage
- NYUAD CGSB
- Living Relic
- Vercel
- D3.js
- OSV Fellowship

You can delete these and add your own!

---

## Customization

### Change Colors

Edit `style.css`:
```css
:root {
  --color-research: #5b8ff9;
  --color-tool: #5ad8a6;
  /* etc. */
}
```

### Add Categories

Edit `storage.js` and `app.js` to add new category types.

### Modify Graph Behavior

Edit `graph.js`:
- Node size
- Link distance
- Force strength
- Zoom limits

---

## Data Structure

Each topic node:
```json
{
  "id": "unique-id",
  "title": "Topic Name",
  "description": "Brief description",
  "category": "research|tool|concept|person|place|event",
  "tags": ["tag1", "tag2"],
  "content": "Full notes",
  "sources": ["url1", "url2"],
  "createdAt": "2026-04-20T12:00:00Z",
  "updatedAt": "2026-04-20T12:00:00Z"
}
```

Links:
```json
{
  "source": "node-id-1",
  "target": "node-id-2"
}
```

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Escape` | Close modal/panel |
| `Delete` | Delete selected node (with confirmation) |

---

## Browser Support

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)

Requires: ES6+, LocalStorage, SVG support

---

## Troubleshooting

### Graph not showing
- Check browser console for errors
- Ensure D3.js CDN is accessible
- Try clearing browser cache

### Data not saving
- Check if LocalStorage is enabled
- Try different browser
- Export data regularly as backup

### Import fails
- Ensure JSON format matches expected structure
- Check for syntax errors in JSON file

---

## Future Features

- [ ] AI-powered correlation suggestions
- [ ] Timeline view
- [ ] Calendar integration
- [ ] Multi-user collaboration
- [ ] API for programmatic access
- [ ] Mobile app
- [ ] Obsidian plugin sync
- [ ] Auto-tagging from content

---

## Credits

**Inspired by:**
- Obsidian (graph view, wikilinks)
- Roam Research (bidirectional links)
- D3.js (force-directed graphs)

**Built for:** Research knowledge management in bioart and interdisciplinary projects

---

## License

MIT License - feel free to use, modify, and deploy!
