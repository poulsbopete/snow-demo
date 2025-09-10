# Snowflake Demo - AWS CloudFront Frontend

A modern web application that displays sample data from Snowflake in Elasticsearch, featuring employee profiles with headshots and company articles, similar to Workday.

## 🚀 Features

- **Employee Profiles**: Browse employee information with professional headshots, roles, departments, and skills
- **Company Articles**: Read condensed articles on various topics like technology, leadership, and design
- **Advanced Search**: Full-text search across employees and articles using Elasticsearch
- **Modern UI**: Responsive design built with React and Tailwind CSS
- **CloudFront Distribution**: Fast, global content delivery with AWS CloudFront

## 🏗️ Architecture

- **Frontend**: React with TypeScript and Tailwind CSS
- **Backend**: Express.js with Elasticsearch integration
- **Search**: Elasticsearch with fuzzy matching and highlighting
- **Deployment**: AWS CloudFront + S3 + Lambda + API Gateway
- **Data Source**: Elasticsearch Serverless with sample Snowflake-style data

## 📋 Prerequisites

- Node.js 18+ and npm
- AWS CLI configured with appropriate permissions
- Elasticsearch Serverless cluster (already configured)

## 🛠️ Local Development

1. **Install dependencies**:
   ```bash
   npm install
   cd client && npm install && cd ..
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 🌐 Deployment to AWS

### Quick Deploy

```bash
./deploy.sh dev
```

### Manual Deployment

1. **Build the application**:
   ```bash
   npm run build
   ```

2. **Deploy CloudFormation stack**:
   ```bash
   aws cloudformation deploy \
     --template-file cloudformation-template.yaml \
     --stack-name snowflake-demo-dev \
     --capabilities CAPABILITY_IAM
   ```

3. **Upload static assets**:
   ```bash
   aws s3 sync client/build/ s3://your-bucket-name/
   ```

## 📊 Sample Data

The application includes sample data for:

### Employees
- Sarah Johnson - Senior Software Engineer
- Michael Chen - Product Manager  
- Emily Rodriguez - UX Designer
- David Kim - Data Scientist
- Lisa Thompson - Marketing Director

### Articles
- The Future of Cloud Computing in 2024
- Building Inclusive Teams: A Guide for Leaders
- Design Systems: Scaling Design at Enterprise Level
- Machine Learning in Production: Lessons Learned
- The Evolution of Digital Marketing in 2024

## 🔍 Search Features

- **Fuzzy Search**: Find results even with typos
- **Multi-field Search**: Search across names, titles, content, and more
- **Highlighting**: Search terms are highlighted in results
- **Type Filtering**: Filter by employees or articles
- **Real-time Results**: Instant search as you type

## 🎨 UI Components

- **Header**: Navigation with seed data button and connection status
- **Search Bar**: Global search with clear functionality
- **Employee Grid**: Card-based layout with headshots and key info
- **Article List**: Article cards with images and metadata
- **Responsive Design**: Works on desktop, tablet, and mobile

## 🔧 Configuration

Environment variables in `.env`:
```
OPENAI_API_KEY=your-openai-key
ELASTICSEARCH_URL=your-elasticsearch-url
ELASTICSEARCH_API_KEY=your-elasticsearch-api-key
ELASTICSEARCH_INDEX=search-snow
PORT=5000
NODE_ENV=development
```

## 📁 Project Structure

```
snow-demo/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── types.ts        # TypeScript interfaces
│   │   └── App.tsx         # Main app component
│   └── public/             # Static assets
├── server.js               # Express backend
├── package.json            # Dependencies
├── embed-widget.js         # Embeddable JavaScript widget
├── embed-example.html      # Widget demo and documentation
├── EMBED-WIDGET-README.md  # Widget integration guide
├── cloudformation-template.yaml  # AWS infrastructure
├── deploy.sh               # Deployment script
└── README.md               # This file
```

## 🚀 Getting Started

1. **Clone and setup**:
   ```bash
   git clone <repository>
   cd snow-demo
   npm install
   cd client && npm install && cd ..
   ```

2. **Seed sample data**:
   - Start the application
   - Click "Seed Sample Data" button
   - Wait for confirmation

3. **Explore the features**:
   - Browse employee profiles
   - Read company articles
   - Test the search functionality
   - Try the clickable search suggestions

## 🔌 Embeddable Widget

The application includes a standalone JavaScript widget that can be embedded into any website:

### Quick Integration
```html
<!-- Add to your HTML page -->
<div id="company-search-widget"></div>
<script src="embed-widget.js"></script>
```

### Features
- **Drop-in solution** - Works with any website
- **Customizable themes** - Light and dark modes
- **Responsive design** - Mobile-friendly
- **No dependencies** - Self-contained JavaScript
- **Easy configuration** - Simple API

### Files
- `embed-widget.js` - The embeddable widget
- `embed-example.html` - Live demo and documentation
- `EMBED-WIDGET-README.md` - Complete integration guide

### Try the Demo
Open `embed-example.html` in your browser to see the widget in action!

## 🔒 Security

- Environment variables for sensitive data
- CORS enabled for cross-origin requests
- Helmet.js for security headers
- API key authentication for Elasticsearch

## 📈 Performance

- CloudFront CDN for global distribution
- Elasticsearch for fast search
- React optimization with proper state management
- Responsive images and lazy loading

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the logs
3. Create an issue in the repository

---

**Built with ❤️ using React, Express.js, Elasticsearch, and AWS CloudFront**
