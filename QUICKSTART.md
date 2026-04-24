# 🚀 Quick Start Guide

## Run Locally (2 minutes)

```bash
# Navigate to project
cd /Users/fathomers/.openclaw/workspace/knowledge-map

# Start local server
python3 -m http.server 8000

# Visit: http://localhost:8000
```

**That's it!** Your knowledge map is now running.

---

## 🎯 First Steps

### 1. Explore Sample Data

The app comes with 8 pre-loaded research topics:
- Organ-on-Chip
- Brain Organoids
- DNA Data Storage
- NYUAD CGSB
- Living Relic
- Vercel
- D3.js
- OSV Fellowship

**Try:**
- Click nodes to see details
- Drag nodes around
- Zoom in/out with controls
- Hover to highlight connections

### 2. Add Your Own Topics

1. Click **"➕ Add Topic"** (top right)
2. Fill in the form:
   - Title (required)
   - Category (Research, Tool, Concept, etc.)
   - Description
   - Tags (comma-separated)
   - Content/Notes
   - Sources (URLs)
   - Link to existing topics
3. Click **"Save Topic"**

### 3. Get AI Suggestions

1. Click **"✨ AI Suggest"** (top right)
2. Configure API key (first time only):
   - Click **"⚙️ Settings"**
   - Choose provider (OpenAI or DashScope/Qwen)
   - Enter API key
   - Click **"Save AI Settings"**
3. Click **"AI Suggest"** again
4. Wait 10-30 seconds for analysis
5. Review suggestions:
   - **Accept** → Creates connection
   - **Dismiss** → Removes suggestion
   - **Accept All** → Creates all connections

### 4. Search & Filter

- **Search:** Type in search box (top left)
- **Filter:** Uncheck categories in sidebar

### 5. Export Your Data

1. Click **"📤 Export"**
2. Choose format:
   - **JSON** → Backup, import later
   - **Markdown** → Obsidian-compatible

---

## ⚙️ AI Configuration

### Get API Key

**Option 1: OpenAI (Recommended)**
1. Go to: https://platform.openai.com/api-keys
2. Sign up/login
3. Create new API key
4. Copy key (starts with `sk-`)
5. Paste in Settings

**Cost:** ~$0.01-0.10 per analysis (GPT-4o Mini)

**Option 2: DashScope (Qwen/Alibaba)**
1. Go to: https://dashscope.console.aliyun.com/
2. Sign up/login
3. Create API key
4. Copy key
5. Paste in Settings

**Cost:** Lower than OpenAI, good for Asian languages

### Configure in App

1. Click **"⚙️ Settings"** (top right)
2. Select provider
3. Paste API key
4. Click **"Save AI Settings"**
5. Status changes to **"Configured"** ✅

---

## 🎨 Categories Explained

| Category | Color | Use For | Examples |
|----------|-------|---------|----------|
| **Research** | 🔵 Blue | Papers, experiments, studies | Organ-on-Chip, Brain Organoids |
| **Tool** | 🟢 Green | Software, platforms, libraries | Vercel, D3.js, GitHub |
| **Concept** | 🟣 Purple | Ideas, theories, frameworks | DNA Storage, Living Relic |
| **Person** | 🟠 Orange | Collaborators, researchers | Dr. Nisamanee, Carmen K. |
| **Place** | 🔴 Red | Institutions, locations | NYUAD CGSB, Mahidol |
| **Event** | 🟡 Yellow | Conferences, deadlines, grants | OSV Fellowship, LACMA |

---

## 💡 Tips & Tricks

### Efficient Topic Entry

1. **Add topics quickly:** Just title + category first
2. **Edit later:** Click node → Edit button
3. **Batch add:** Add all topics, then link them

### AI Best Practices

1. **Add 5+ topics** before using AI suggestions
2. **Write good descriptions** → Better AI analysis
3. **Use specific tags** → More accurate correlations
4. **Review suggestions** → AI isn't perfect!

### Graph Navigation

- **Drag:** Move nodes around
- **Scroll:** Zoom in/out
- **Click + drag background:** Pan view
- **Double-click node:** Focus on it
- **Fullscreen button:** Immersive view

### Data Management

- **Auto-save:** Everything saves automatically
- **Export regularly:** Backup your knowledge base
- **Import:** Restore from backup or merge datasets

---

## 🐛 Troubleshooting

### Graph not showing
- Refresh page
- Check browser console (F12)
- Clear cache (Cmd+Shift+R)

### AI suggestions failing
- Check API key is valid
- Ensure you have 2+ topics
- Check internet connection
- Try different AI provider

### Data not saving
- Check browser allows LocalStorage
- Try different browser
- Export data as backup

### Import fails
- Ensure JSON format is correct
- Don't modify exported JSON manually

---

## 📊 Stats & Metrics

View in sidebar (bottom):
- **Total Nodes:** Number of topics
- **Total Links:** Number of connections
- **Categories:** How many categories used

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Escape` | Close modal/panel |
| `Delete` | Delete selected node (with confirmation) |
| `Cmd/Ctrl + F` | Focus search box |

---

## 🔄 Next Steps

1. **Add your research topics**
2. **Configure AI** for smart suggestions
3. **Build your knowledge network**
4. **Export to Obsidian** if you use it
5. **Deploy online** when ready (see DEPLOYMENT.md)

---

## 📞 Support

- **Issues:** Check browser console for errors
- **Feature requests:** Modify code and redeploy!
- **Documentation:** See DEPLOYMENT.md for hosting

---

**Happy knowledge mapping! 🧠✨**
