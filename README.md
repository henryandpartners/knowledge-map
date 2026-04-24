# 🧠 Research Knowledge Map

> Interactive knowledge network for research topics, inspired by Obsidian's graph view.

## 🖼️ Demo

**Local:** http://localhost:8000
**Live:** [your-knowledge-map.vercel.app](https://your-knowledge-map.vercel.app)

## 🚀 Quick Start

```bash
# Navigate to project
cd knowledge-map

# Start local server
python3 -m http.server 8000

# Visit: http://localhost:8000
```

## 🛠️ Tech Stack

- **Frontend:** HTML, CSS, JavaScript
- **Graph Visualization:** D3.js v7
- **Data Storage:** JSON (local), IndexedDB (browser)
- **Deployment:** Vercel
- **Inspiration:** Obsidian graph view

## 📁 Project Structure

```
knowledge-map/
├── index.html          # Main application
├── style.css           # Styles
├── app.js              # Main application logic
├── graph.js            # D3 graph visualization
├── storage.js          # Data persistence (JSON/IndexedDB)
├── data/
│   └── knowledge.json  # Knowledge base data
├── assets/
│   └── icons/
└── README.md
```

## 🎯 Features

- ✅ **Interactive Graph:** Zoom, pan, drag nodes
- ✅ **Expandable Nodes:** Click to expand/collapse connections
- ✅ **Add Topics:** Create new knowledge nodes
- ✅ **Link Topics:** Find and create correlations
- ✅ **Search:** Filter nodes by title/tags
- ✅ **Color Coding:** Group by category/topic type
- ✅ **AI-Powered Suggestions:** Smart connection recommendations
- ✅ **Export:** JSON, Markdown (Obsidian-compatible)
- ✅ **Import:** Load existing knowledge bases
- ✅ **Auto-Save:** LocalStorage persistence
- ✅ **Deploy Ready:** Static site, works on Vercel

## 📝 Data Structure

Each knowledge node contains:

```json
{
  "id": "unique-id",
  "title": "Topic Name",
  "description": "Brief description",
  "category": "research|tool|concept|person|place",
  "tags": ["tag1", "tag2"],
  "content": "Full notes and research",
  "sources": ["url1", "url2"],
  "createdAt": "2026-04-20T12:00:00Z",
  "updatedAt": "2026-04-20T12:00:00Z",
  "links": ["connected-node-id-1", "connected-node-id-2"]
}
```

## 🔗 Obsidian Compatibility

- Export nodes as Markdown files with frontmatter
- Bidirectional links using `[[wikilinks]]`
- Graph view mirrors Obsidian's structure
- Import Obsidian vault (future feature)

## 🎨 Color Categories

| Category | Color | Use For |
|----------|-------|---------|
| Research | 🔵 Blue | Research topics, papers |
| Tool | 🟢 Green | Software, platforms |
| Concept | 🟣 Purple | Ideas, theories |
| Person | 🟠 Orange | Collaborators, researchers |
| Place | 🔴 Red | Locations, institutions |
| Event | 🟡 Yellow | Conferences, deadlines |

## 📊 Future Features

- [ ] AI-powered correlation suggestions
- [ ] Auto-tagging from content
- [ ] Timeline view
- [ ] Calendar integration (deadlines, events)
- [ ] Collaboration (multi-user editing)
- [ ] API for programmatic access
- [ ] Mobile app (React Native)
- [ ] Obsidian plugin sync

## 👤 Author

**Henry Tan**
- GitHub: [@cyberotics](https://github.com/cyberotics)
- Research: Bioart, DNA storage, organoids

## 📄 License

MIT License

---

*Built for organizing complex research networks*
