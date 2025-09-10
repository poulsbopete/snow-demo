# 🤖 AI-Enhanced Company Search Application

A modern, intelligent search application for company employees and knowledge base articles, powered by OpenAI and built with React, TypeScript, and Elasticsearch.

## ✨ Features

### 🔍 Smart Search
- **Natural Language Queries**: Ask questions like "Find engineers in San Francisco"
- **AI-Powered Suggestions**: Real-time search suggestions based on context
- **Intent Analysis**: AI understands what you're looking for
- **Smart Filtering**: Automatic filtering based on query analysis

### 🎯 AI-Enhanced Results
- **Relevance Scoring**: AI-enhanced result ranking
- **Content Summarization**: Auto-generate summaries for articles
- **Contextual Highlighting**: Smart highlighting of relevant content
- **Visual AI Indicators**: Clear indicators of AI-processed results

### 📱 Modern Interface
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Real-time Search**: Instant results as you type
- **Embeddable Widget**: JavaScript widget for easy integration
- **Professional UI**: Clean interface with Tailwind CSS

## 🚀 Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Search Engine**: Elasticsearch
- **AI Integration**: OpenAI GPT-3.5-turbo
- **Deployment**: AWS CloudFront, S3, Lambda, API Gateway

## ⚡ Quick Start

### Prerequisites

- Node.js 16+ and npm
- Elasticsearch instance
- OpenAI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone git@github.com:poulsbopete/snow-demo.git
   cd snow-demo
   ```

2. **Install dependencies**
   ```bash
   # Backend dependencies
   npm install
   
   # Frontend dependencies
   cd client
   npm install
   cd ..
   ```

3. **Environment Setup**
   ```bash
   # Create your environment file
   touch .env
   
   # Add your environment variables to .env
   OPENAI_API_KEY=your_openai_api_key_here
   ELASTICSEARCH_URL=your_elasticsearch_url_here
   ELASTICSEARCH_API_KEY=your_elasticsearch_api_key_here
   ELASTICSEARCH_INDEX=your_elasticsearch_index_here
   PORT=3001
   ```

4. **Seed Sample Data**
   ```bash
   # Start the server
   npm start
   
   # In another terminal, seed the data
   curl -X POST http://localhost:3001/api/seed
   ```

5. **Build and Run**
   ```bash
   # Build the React app
   cd client
   npm run build
   cd ..
   
   # Start the server (serves both API and React app)
   npm start
   ```

6. **Access the Application**
   - Open http://localhost:3001 in your browser
   - Try both regular search and AI search modes!

## 🤖 AI Features

### Smart Search Modes
- **Regular Search**: Traditional keyword-based search
- **AI Search**: Natural language processing with intent analysis
- **Toggle Between Modes**: Easy switching with visual indicators

### AI Capabilities
- **Query Understanding**: Processes natural language questions
- **Context-Aware Suggestions**: Smart autocomplete based on data
- **Intent Analysis**: Shows what the AI understood from your query
- **Content Summarization**: Generate summaries for long articles

### Example AI Queries
- "Find engineers in San Francisco"
- "Show me security policies"
- "Who knows React?"
- "Remote work guidelines"

## 🔧 API Endpoints

### Search Endpoints
- `GET /api/search?q={query}` - Regular search
- `GET /api/ai/search?q={query}` - AI-powered search
- `GET /api/ai/suggestions?q={query}` - AI search suggestions
- `POST /api/ai/summarize` - Content summarization

### Data Endpoints
- `GET /api/employees` - List all employees
- `GET /api/articles` - List all articles
- `POST /api/seed` - Seed sample data

## 📦 Embeddable Widget

The application includes a standalone JavaScript widget with AI capabilities:

```html
<div id="company-search-widget"></div>
<script src="https://your-domain.com/embed-widget.js"></script>
```

### Widget Features
- **AI Toggle**: Switch between regular and AI search
- **Smart Suggestions**: AI-powered search examples
- **Responsive Design**: Works on any website
- **Easy Integration**: Single script tag

See `EMBED-WIDGET-README.md` for detailed integration instructions.

## 🏗️ Project Structure

```
snow-demo/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── AISearchBar.tsx      # AI-enhanced search
│   │   │   ├── AISearchResults.tsx  # AI results display
│   │   │   └── ...                  # Other components
│   │   ├── types.ts        # TypeScript interfaces
│   │   └── App.tsx         # Main application
│   ├── public/             # Static assets
│   └── build/              # Production build
├── server.js               # Express backend with AI endpoints
├── embed-widget.js         # Standalone widget with AI
├── cloudformation-template.yaml  # AWS deployment
└── deploy.sh               # Deployment script
```

## ☁️ AWS Deployment

### CloudFront Deployment

1. **Update Configuration**
   ```bash
   # Edit deploy.sh with your AWS details
   AWS_REGION=us-east-1
   STACK_NAME=snow-demo
   ```

2. **Deploy to AWS**
   ```bash
   chmod +x deploy.sh
   ./deploy.sh
   ```

3. **Access Your Application**
   - The script will output the CloudFront URL
   - Your AI-enhanced application will be available at the provided URL

## 🔐 Security

- Environment variables are properly ignored in git
- API keys should be stored securely
- Use the provided template for your configuration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

---

**Ready to deploy your AI-enhanced company search to AWS CloudFront!** 🚀