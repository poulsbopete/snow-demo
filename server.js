const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');
require('dotenv').config();

const { Client } = require('@elastic/elasticsearch');
const OpenAI = require('openai');

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Elasticsearch client
const client = new Client({
  node: process.env.ELASTICSEARCH_URL,
  auth: {
    apiKey: process.env.ELASTICSEARCH_API_KEY
  },
  apiVersion: '8.0'
});

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https://images.unsplash.com"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      connectSrc: ["'self'"]
    }
  }
}));
app.use(compression());
app.use(cors());
app.use(express.json());

// Serve static files from React build
app.use(express.static(path.join(__dirname, 'client/build'), {
  index: false // Don't serve index.html for all routes
}));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Get all employees
app.get('/api/employees', async (req, res) => {
  try {
    const response = await client.search({
      index: process.env.ELASTICSEARCH_INDEX,
      body: {
        query: {
          bool: {
            must: [
              { term: { type: 'employee' } }
            ]
          }
        },
        size: 100
      }
    });

    const employees = response.hits.hits.map(hit => ({
      id: hit._id,
      ...hit._source
    }));

    res.json(employees);
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

// Get employee by ID
app.get('/api/employees/:id', async (req, res) => {
  try {
    const response = await client.get({
      index: process.env.ELASTICSEARCH_INDEX,
      id: req.params.id
    });

    res.json({
      id: response._id,
      ...response._source
    });
  } catch (error) {
    console.error('Error fetching employee:', error);
    res.status(404).json({ error: 'Employee not found' });
  }
});

// Get all articles
app.get('/api/articles', async (req, res) => {
  try {
    const response = await client.search({
      index: process.env.ELASTICSEARCH_INDEX,
      body: {
        query: {
          bool: {
            must: [
              { term: { type: 'article' } }
            ]
          }
        },
        size: 50,
        sort: [
          { published_date: { order: 'desc' } }
        ]
      }
    });

    const articles = response.hits.hits.map(hit => ({
      id: hit._id,
      ...hit._source
    }));

    res.json(articles);
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({ error: 'Failed to fetch articles' });
  }
});

// Search functionality
app.get('/api/search', async (req, res) => {
  try {
    const { q, type } = req.query;
    
    if (!q) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const mustQueries = [
      {
        multi_match: {
          query: q,
          fields: ['name^2', 'title^2', 'content', 'department', 'role', 'summary'],
          type: 'best_fields',
          fuzziness: 'AUTO'
        }
      }
    ];

    if (type) {
      mustQueries.push({ term: { type: type } });
    }

    const response = await client.search({
      index: process.env.ELASTICSEARCH_INDEX,
      body: {
        query: {
          bool: {
            must: mustQueries
          }
        },
        size: 50,
        highlight: {
          fields: {
            name: {},
            title: {},
            content: {},
            summary: {}
          }
        }
      }
    });

    const results = response.hits.hits.map(hit => ({
      id: hit._id,
      ...hit._source,
      highlight: hit.highlight
    }));

    res.json({
      query: q,
      total: response.hits.total.value,
      results
    });
  } catch (error) {
    console.error('Error searching:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// AI-powered search suggestions
app.get('/api/ai/suggestions', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.length < 2) {
      return res.json({ suggestions: [] });
    }

    // Get context from existing data
    const contextResponse = await client.search({
      index: process.env.ELASTICSEARCH_INDEX,
      body: {
        query: {
          multi_match: {
            query: q,
            fields: ['name^2', 'title^2', 'content', 'department', 'role', 'summary'],
            type: 'best_fields',
            fuzziness: 'AUTO'
          }
        },
        size: 5
      }
    });

    const context = contextResponse.hits.hits.map(hit => ({
      type: hit._source.type,
      name: hit._source.name || hit._source.title,
      department: hit._source.department,
      role: hit._source.role
    }));

    // Use OpenAI to generate smart suggestions
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `You are a helpful assistant that generates search suggestions for a company search system. 
          Based on the user's partial query and available data context, suggest 3-5 relevant search terms.
          
          Available data types: employees (with names, roles, departments) and articles (with titles, categories).
          
          Return only a JSON array of suggestion strings, no other text.`
        },
        {
          role: "user",
          content: `User typed: "${q}"
          
          Available context: ${JSON.stringify(context)}
          
          Generate smart search suggestions that would help the user find relevant people or information.`
        }
      ],
      max_tokens: 150,
      temperature: 0.7
    });

    const suggestions = JSON.parse(completion.choices[0].message.content);
    
    res.json({ suggestions });
  } catch (error) {
    console.error('Error generating AI suggestions:', error);
    res.json({ suggestions: [] });
  }
});

// AI-powered natural language search
app.get('/api/ai/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    // Use OpenAI to understand the natural language query
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `You are a search query processor for a company search system. 
          Convert natural language queries into structured search parameters.
          
          Available data types:
          - Employees: name, role, department, location, skills, bio
          - Articles: title, content, author, category, summary
          
          Return a JSON object with these fields:
          - searchTerms: array of key search terms
          - filters: object with type, department, location, etc.
          - intent: "find_people", "find_articles", or "general"
          
          Example: "Find engineers in San Francisco who know React"
          Response: {"searchTerms": ["engineer", "React"], "filters": {"type": "employee", "department": "Engineering", "location": "San Francisco"}, "intent": "find_people"}`
        },
        {
          role: "user",
          content: `Process this search query: "${q}"`
        }
      ],
      max_tokens: 200,
      temperature: 0.3
    });

    const searchParams = JSON.parse(completion.choices[0].message.content);
    
    // Build Elasticsearch query based on AI analysis
    const mustQueries = [];
    
    // Add search terms
    if (searchParams.searchTerms && searchParams.searchTerms.length > 0) {
      mustQueries.push({
        multi_match: {
          query: searchParams.searchTerms.join(' '),
          fields: ['name^2', 'title^2', 'content', 'department', 'role', 'summary', 'skills'],
          type: 'best_fields',
          fuzziness: 'AUTO'
        }
      });
    }

    // Add filters
    if (searchParams.filters) {
      if (searchParams.filters.type) {
        mustQueries.push({ term: { type: searchParams.filters.type } });
      }
      if (searchParams.filters.department) {
        mustQueries.push({ term: { department: searchParams.filters.department } });
      }
      if (searchParams.filters.location) {
        mustQueries.push({ match: { location: searchParams.filters.location } });
      }
    }

    const response = await client.search({
      index: process.env.ELASTICSEARCH_INDEX,
      body: {
        query: {
          bool: {
            must: mustQueries
          }
        },
        size: 20,
        highlight: {
          fields: {
            name: {},
            title: {},
            content: {},
            summary: {},
            skills: {}
          }
        }
      }
    });

    const results = response.hits.hits.map(hit => ({
      id: hit._id,
      ...hit._source,
      highlight: hit.highlight,
      aiRelevance: true
    }));

    res.json({
      query: q,
      aiProcessed: searchParams,
      total: response.hits.total.value,
      results
    });
  } catch (error) {
    console.error('Error in AI search:', error);
    res.status(500).json({ error: 'AI search failed' });
  }
});

// AI-powered content summarization
app.post('/api/ai/summarize', async (req, res) => {
  try {
    const { content, type } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `You are a helpful assistant that creates concise summaries of company content.
          Create a 2-3 sentence summary that captures the key points.
          Keep it professional and informative.`
        },
        {
          role: "user",
          content: `Summarize this ${type || 'content'}: ${content.substring(0, 1000)}`
        }
      ],
      max_tokens: 100,
      temperature: 0.5
    });

    const summary = completion.choices[0].message.content;
    
    res.json({ summary });
  } catch (error) {
    console.error('Error generating summary:', error);
    res.status(500).json({ error: 'Summary generation failed' });
  }
});

// Seed sample data
app.post('/api/seed', async (req, res) => {
  try {
    const sampleData = [
      // Employee data
      {
        type: 'employee',
        name: 'Sarah Johnson',
        email: 'sarah.johnson@company.com',
        department: 'Engineering',
        role: 'Senior Software Engineer',
        location: 'San Francisco, CA',
        start_date: '2020-03-15',
        bio: 'Passionate about building scalable systems and mentoring junior developers. Loves hiking and photography.',
        skills: ['JavaScript', 'React', 'Node.js', 'AWS', 'Python'],
        headshot_url: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=300&h=300&fit=crop&crop=face'
      },
      {
        type: 'employee',
        name: 'Michael Chen',
        email: 'michael.chen@company.com',
        department: 'Product',
        role: 'Product Manager',
        location: 'New York, NY',
        start_date: '2019-07-22',
        bio: 'Strategic thinker with a focus on user experience and data-driven decisions. Enjoys cooking and traveling.',
        skills: ['Product Strategy', 'Analytics', 'User Research', 'Agile', 'SQL'],
        headshot_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face'
      },
      {
        type: 'employee',
        name: 'Emily Rodriguez',
        email: 'emily.rodriguez@company.com',
        department: 'Design',
        role: 'UX Designer',
        location: 'Austin, TX',
        start_date: '2021-01-10',
        bio: 'Creative designer passionate about creating intuitive user experiences. Loves art galleries and coffee.',
        skills: ['Figma', 'User Research', 'Prototyping', 'Design Systems', 'Illustration'],
        headshot_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&h=300&fit=crop&crop=face'
      },
      {
        type: 'employee',
        name: 'David Kim',
        email: 'david.kim@company.com',
        department: 'Data Science',
        role: 'Data Scientist',
        location: 'Seattle, WA',
        start_date: '2020-09-05',
        bio: 'Data enthusiast with expertise in machine learning and statistical analysis. Enjoys board games and hiking.',
        skills: ['Python', 'Machine Learning', 'SQL', 'TensorFlow', 'Statistics'],
        headshot_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop&crop=face'
      },
      {
        type: 'employee',
        name: 'Lisa Thompson',
        email: 'lisa.thompson@company.com',
        department: 'Marketing',
        role: 'Marketing Director',
        location: 'Chicago, IL',
        start_date: '2018-11-12',
        bio: 'Marketing strategist with a passion for brand storytelling and digital campaigns. Loves yoga and reading.',
        skills: ['Digital Marketing', 'Brand Strategy', 'Content Creation', 'Analytics', 'Social Media'],
        headshot_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&h=300&fit=crop&crop=face'
      },
      // Knowledge Base Articles
      {
        type: 'article',
        title: 'How to Reset Your Password',
        summary: 'Step-by-step guide for resetting your company password and accessing your account.',
        content: 'If you\'ve forgotten your password or need to reset it for security reasons, follow these steps: 1) Go to the company login page, 2) Click "Forgot Password", 3) Enter your company email address, 4) Check your email for reset instructions, 5) Follow the link and create a new password. Contact IT support if you need assistance.',
        author: 'IT Support',
        published_date: '2024-01-20',
        category: 'IT Support',
        read_time: '2 min read',
        image_url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&h=300&fit=crop'
      },
      {
        type: 'article',
        title: 'VPN Setup Instructions',
        summary: 'Complete guide to setting up and using the company VPN for remote work.',
        content: 'To connect to the company VPN: 1) Download the VPN client from the IT portal, 2) Install the software on your device, 3) Launch the application and enter your credentials, 4) Select the appropriate server location, 5) Click connect. The VPN provides secure access to internal company resources when working remotely.',
        author: 'IT Support',
        published_date: '2024-01-18',
        category: 'IT Support',
        read_time: '3 min read',
        image_url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&h=300&fit=crop'
      },
      {
        type: 'article',
        title: 'Employee Benefits Overview',
        summary: 'Comprehensive guide to all employee benefits including health insurance, retirement plans, and perks.',
        content: 'Our company offers a comprehensive benefits package including: Health insurance with multiple plan options, Dental and vision coverage, 401(k) retirement plan with company matching, Paid time off and sick leave, Flexible spending accounts, Employee assistance program, Gym membership reimbursement, and Professional development opportunities.',
        author: 'HR Department',
        published_date: '2024-01-15',
        category: 'HR',
        read_time: '5 min read',
        image_url: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&h=300&fit=crop'
      },
      {
        type: 'article',
        title: 'Expense Report Guidelines',
        summary: 'How to submit expense reports and what expenses are eligible for reimbursement.',
        content: 'To submit an expense report: 1) Log into the expense management system, 2) Create a new report, 3) Add receipts and expense details, 4) Categorize expenses appropriately, 5) Submit for approval. Eligible expenses include business travel, meals with clients, office supplies, and professional development. Keep all receipts and submit within 30 days.',
        author: 'Finance Department',
        published_date: '2024-01-12',
        category: 'Finance',
        read_time: '4 min read',
        image_url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&h=300&fit=crop'
      },
      {
        type: 'article',
        title: 'Remote Work Policy',
        summary: 'Company policies and guidelines for remote work arrangements.',
        content: 'Remote work is available for eligible positions with manager approval. Guidelines include: Maintain regular communication with your team, Use company-approved tools and software, Ensure a secure and professional workspace, Follow all security protocols, Attend required meetings and maintain availability during business hours, Submit timesheets and reports as required.',
        author: 'HR Department',
        published_date: '2024-01-10',
        category: 'HR',
        read_time: '6 min read',
        image_url: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=600&h=300&fit=crop'
      },
      {
        type: 'article',
        title: 'Software Development Best Practices',
        summary: 'Coding standards, version control, and development workflow guidelines.',
        content: 'Our development team follows these best practices: Use Git for version control with feature branches, Write clean, documented code following our style guide, Implement comprehensive testing including unit and integration tests, Conduct code reviews for all changes, Use continuous integration and deployment, Follow security best practices and regular dependency updates.',
        author: 'Engineering Team',
        published_date: '2024-01-08',
        category: 'Engineering',
        read_time: '7 min read',
        image_url: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&h=300&fit=crop'
      },
      {
        type: 'article',
        title: 'Customer Support Escalation Process',
        summary: 'When and how to escalate customer issues to senior support or management.',
        content: 'Escalate customer issues when: The customer is threatening to cancel, Technical issues require senior expertise, The customer requests to speak with a manager, SLA response times are at risk, Legal or compliance issues are involved. Use the escalation form in the CRM system and include all relevant details, customer history, and attempted solutions.',
        author: 'Customer Success',
        published_date: '2024-01-05',
        category: 'Customer Support',
        read_time: '3 min read',
        image_url: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=300&fit=crop'
      },
      {
        type: 'article',
        title: 'Data Security Guidelines',
        summary: 'Important security practices for handling company and customer data.',
        content: 'Protect company data by: Using strong, unique passwords and two-factor authentication, Encrypting sensitive data in transit and at rest, Following the principle of least privilege for access, Regularly updating software and systems, Reporting security incidents immediately, Using secure networks and avoiding public WiFi for work, Following data retention and disposal policies.',
        author: 'Security Team',
        published_date: '2024-01-03',
        category: 'Security',
        read_time: '5 min read',
        image_url: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600&h=300&fit=crop'
      },
      {
        type: 'article',
        title: 'Project Management Workflow',
        summary: 'How to plan, track, and deliver projects using our project management tools.',
        content: 'Our project management process includes: Define project scope and requirements, Create a detailed project plan with milestones, Assign tasks and responsibilities to team members, Track progress using our project management software, Conduct regular status meetings and updates, Manage risks and issues proactively, Deliver projects on time and within budget.',
        author: 'Project Management Office',
        published_date: '2024-01-01',
        category: 'Project Management',
        read_time: '6 min read',
        image_url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=300&fit=crop'
      },
      {
        type: 'article',
        title: 'New Employee Onboarding Checklist',
        summary: 'Complete checklist for welcoming new employees and getting them up to speed.',
        content: 'New employee onboarding includes: Complete HR paperwork and benefits enrollment, Set up computer, email, and system access, Provide company handbook and policies, Schedule meetings with key team members, Assign a mentor or buddy, Review job responsibilities and expectations, Complete required training modules, Set up workspace and equipment, Schedule 30, 60, and 90-day check-ins.',
        author: 'HR Department',
        published_date: '2023-12-28',
        category: 'HR',
        read_time: '4 min read',
        image_url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=300&fit=crop'
      }
    ];

    // Index sample data
    const body = [];
    for (const item of sampleData) {
      body.push({ index: { _index: process.env.ELASTICSEARCH_INDEX } });
      body.push(item);
    }

    const response = await client.bulk({ body });
    
    res.json({ 
      message: 'Sample data seeded successfully',
      indexed: response.items.length
    });
  } catch (error) {
    console.error('Error seeding data:', error);
    res.status(500).json({ error: 'Failed to seed data' });
  }
});

// Catch all handler for React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});
