# 🔍 Company Search Widget - Embeddable JavaScript

A lightweight, customizable search widget that can be embedded into any website to provide company-wide search functionality.

## ✨ Features

- **🎨 Customizable**: Light/dark themes, custom styling
- **📱 Responsive**: Works on all devices
- **⚡ Fast**: Minimal JavaScript footprint
- **🔧 Easy Integration**: Drop-in solution
- **🎯 Smart Search**: Fuzzy matching and highlighting
- **🛡️ Secure**: No external dependencies

## 🚀 Quick Start

### 1. Basic Integration

Add the widget to your HTML page in just 2 steps:

```html
<!-- Add a container div -->
<div id="company-search-widget"></div>

<!-- Include the widget script -->
<script src="embed-widget.js"></script>
```

That's it! The widget will automatically initialize and be ready to use.

### 2. Custom Configuration

For more control, initialize the widget manually:

```html
<div id="my-search-widget"></div>

<script src="embed-widget.js"></script>
<script>
new CompanySearchWidget({
  containerId: 'my-search-widget',
  apiEndpoint: 'https://your-api.com/api',
  theme: 'dark',
  placeholder: 'Search your company...',
  showSuggestions: true,
  maxResults: 20
});
</script>
```

## ⚙️ Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `apiEndpoint` | string | `'http://localhost:3001/api'` | Your API endpoint URL |
| `containerId` | string | `'company-search-widget'` | ID of the container element |
| `theme` | string | `'light'` | Theme: 'light' or 'dark' |
| `placeholder` | string | `'Search employees, documents...'` | Search input placeholder |
| `showSuggestions` | boolean | `true` | Show/hide search suggestions |
| `maxResults` | number | `10` | Maximum results to display |

## 🔌 API Requirements

Your API should provide a search endpoint that accepts a query parameter and returns results in this format:

### Request
```
GET /api/search?q=search_term
```

### Response
```json
{
  "query": "search_term",
  "total": 5,
  "results": [
    {
      "id": "1",
      "type": "employee",
      "name": "John Doe",
      "role": "Software Engineer",
      "department": "Engineering",
      "location": "San Francisco, CA",
      "email": "john@company.com",
      "headshot_url": "https://example.com/photo.jpg",
      "bio": "Passionate developer...",
      "skills": ["JavaScript", "React", "Node.js"]
    },
    {
      "id": "2",
      "type": "article",
      "title": "Company Policy Guide",
      "summary": "Complete guide to company policies...",
      "author": "HR Team",
      "category": "HR",
      "published_date": "2024-01-01",
      "read_time": "5 min read"
    }
  ]
}
```

## 🎨 Styling & Customization

### CSS Classes

The widget uses these CSS classes that you can override:

```css
.company-search-widget { /* Main container */ }
.search-input { /* Search input field */ }
.search-button { /* Search button */ }
.result-item { /* Individual result items */ }
.result-item.employee { /* Employee results */ }
.result-item.article { /* Article results */ }
.suggestion-tag { /* Search suggestion tags */ }
```

### Custom Styling Example

```html
<style>
.company-search-widget {
  border: 2px solid #3b82f6;
  border-radius: 12px;
  padding: 24px;
}

.search-input {
  border-color: #3b82f6;
  font-size: 18px;
}

.result-item {
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}
</style>
```

## 🌐 CORS Configuration

If you're embedding the widget on a different domain than your API, you'll need to configure CORS headers:

```javascript
// Express.js example
app.use(cors({
  origin: ['https://your-website.com', 'https://another-domain.com'],
  credentials: true
}));
```

## 📱 Responsive Design

The widget is fully responsive and will adapt to different screen sizes:

- **Desktop**: Full-width layout with side-by-side results
- **Tablet**: Optimized spacing and touch-friendly buttons
- **Mobile**: Stacked layout with larger touch targets

## 🔒 Security Considerations

- The widget makes requests directly to your API
- No data is stored or transmitted to third parties
- All styling and functionality is self-contained
- Works with HTTPS and HTTP endpoints

## 🚀 Deployment

### Option 1: Self-Hosted

1. Download `embed-widget.js`
2. Upload to your web server
3. Include in your HTML pages

### Option 2: CDN

```html
<script src="https://your-cdn.com/embed-widget.js"></script>
```

### Option 3: NPM Package

```bash
npm install company-search-widget
```

```javascript
import CompanySearchWidget from 'company-search-widget';
new CompanySearchWidget({ /* config */ });
```

## 🐛 Troubleshooting

### Widget Not Appearing
- Check that the container element exists
- Verify the script is loaded without errors
- Check browser console for JavaScript errors

### Search Not Working
- Verify API endpoint is correct and accessible
- Check CORS configuration
- Ensure API returns data in expected format

### Styling Issues
- Check for CSS conflicts with your existing styles
- Verify the widget CSS is loaded
- Use browser dev tools to inspect elements

## 📄 License

MIT License - feel free to use in your projects!

## 🤝 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the API requirements
3. Test with the provided example HTML file

---

**Built with ❤️ for seamless company search integration**
