const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');
require('dotenv').config();

const { Client } = require('@elastic/elasticsearch');

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Elasticsearch client
const client = new Client({
  node: process.env.ELASTICSEARCH_URL,
  auth: {
    apiKey: process.env.ELASTICSEARCH_API_KEY
  }
});

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors());
app.use(express.json());

// Serve static files from React build
app.use(express.static(path.join(__dirname, 'client/build')));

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

    const employees = response.body.hits.hits.map(hit => ({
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
      id: response.body._id,
      ...response.body._source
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

    const articles = response.body.hits.hits.map(hit => ({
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

    const results = response.body.hits.hits.map(hit => ({
      id: hit._id,
      ...hit._source,
      highlight: hit.highlight
    }));

    res.json({
      query: q,
      total: response.body.hits.total.value,
      results
    });
  } catch (error) {
    console.error('Error searching:', error);
    res.status(500).json({ error: 'Search failed' });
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
      // Article data
      {
        type: 'article',
        title: 'The Future of Cloud Computing in 2024',
        summary: 'Exploring the latest trends and innovations in cloud technology that are shaping the industry.',
        content: 'Cloud computing continues to evolve at a rapid pace, with new technologies and approaches emerging regularly. In 2024, we\'re seeing significant advances in serverless computing, edge computing, and AI-powered cloud services. These innovations are enabling businesses to scale more efficiently while reducing costs and improving performance.',
        author: 'Sarah Johnson',
        published_date: '2024-01-15',
        category: 'Technology',
        read_time: '5 min read',
        image_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&h=300&fit=crop'
      },
      {
        type: 'article',
        title: 'Building Inclusive Teams: A Guide for Leaders',
        summary: 'How to create and maintain diverse, inclusive teams that drive innovation and success.',
        content: 'Inclusive teams are not just a moral imperative—they\'re a business advantage. Research consistently shows that diverse teams outperform homogeneous ones in terms of innovation, problem-solving, and financial results. This article explores practical strategies for building and maintaining inclusive teams.',
        author: 'Michael Chen',
        published_date: '2024-01-12',
        category: 'Leadership',
        read_time: '7 min read',
        image_url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&h=300&fit=crop'
      },
      {
        type: 'article',
        title: 'Design Systems: Scaling Design at Enterprise Level',
        summary: 'Best practices for implementing and maintaining design systems in large organizations.',
        content: 'Design systems have become essential for scaling design across large organizations. They provide consistency, efficiency, and quality while enabling teams to move faster. This comprehensive guide covers everything from planning and implementation to maintenance and evolution of design systems.',
        author: 'Emily Rodriguez',
        published_date: '2024-01-10',
        category: 'Design',
        read_time: '8 min read',
        image_url: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=600&h=300&fit=crop'
      },
      {
        type: 'article',
        title: 'Machine Learning in Production: Lessons Learned',
        summary: 'Real-world insights from deploying machine learning models in production environments.',
        content: 'Deploying machine learning models to production is often more challenging than building them. This article shares practical lessons learned from real-world ML deployments, covering topics like model monitoring, data drift, and maintaining model performance over time.',
        author: 'David Kim',
        published_date: '2024-01-08',
        category: 'Data Science',
        read_time: '6 min read',
        image_url: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=600&h=300&fit=crop'
      },
      {
        type: 'article',
        title: 'The Evolution of Digital Marketing in 2024',
        summary: 'How digital marketing strategies are adapting to new technologies and consumer behaviors.',
        content: 'Digital marketing continues to evolve rapidly, with new platforms, technologies, and consumer behaviors emerging constantly. This article explores the key trends shaping digital marketing in 2024, from AI-powered personalization to privacy-first approaches.',
        author: 'Lisa Thompson',
        published_date: '2024-01-05',
        category: 'Marketing',
        read_time: '9 min read',
        image_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=300&fit=crop'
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
      indexed: response.body.items.length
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
