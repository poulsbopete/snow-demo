/**
 * Company Search Widget - Embeddable JavaScript
 * 
 * Usage:
 * 1. Include this script in your HTML page
 * 2. Add a div with id="company-search-widget" where you want the search to appear
 * 3. Configure the API endpoint and styling as needed
 * 
 * Example HTML:
 * <div id="company-search-widget"></div>
 * <script src="embed-widget.js"></script>
 */

(function() {
  'use strict';

  // Configuration
  const CONFIG = {
    apiEndpoint: 'http://localhost:3001/api', // Change this to your API endpoint
    containerId: 'company-search-widget',
    theme: 'light', // 'light' or 'dark'
    placeholder: 'Search employees, documents, and internal resources...',
    showSuggestions: true,
    maxResults: 10
  };

  // CSS Styles
  const STYLES = `
    .company-search-widget {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    
    .search-container {
      position: relative;
      margin-bottom: 20px;
    }
    
    .search-input {
      width: 100%;
      padding: 12px 16px;
      padding-right: 120px;
      border: 2px solid #e5e7eb;
      border-radius: 8px;
      font-size: 16px;
      outline: none;
      transition: border-color 0.2s;
    }
    
    .ai-toggle {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      padding: 6px 12px;
      background: #f3f4f6;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .ai-toggle.active {
      background: #8b5cf6;
      color: white;
      border-color: #8b5cf6;
    }
    
    .search-input:focus {
      border-color: #3b82f6;
    }
    
    .search-button {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      background: #3b82f6;
      color: white;
      border: none;
      padding: 8px 12px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
    }
    
    .search-button:hover {
      background: #2563eb;
    }
    
    .loading {
      text-align: center;
      padding: 20px;
      color: #6b7280;
    }
    
    .results-container {
      margin-top: 20px;
    }
    
    .result-item {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 12px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
    
    .result-item.employee {
      border-left: 4px solid #3b82f6;
    }
    
    .result-item.article {
      border-left: 4px solid #10b981;
    }
    
    .result-header {
      display: flex;
      align-items: center;
      margin-bottom: 8px;
    }
    
    .result-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      margin-right: 12px;
      object-fit: cover;
    }
    
    .result-icon {
      width: 40px;
      height: 40px;
      background: #f3f4f6;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 12px;
      color: #6b7280;
    }
    
    .result-title {
      font-weight: 600;
      color: #111827;
      margin: 0;
    }
    
    .result-subtitle {
      color: #6b7280;
      font-size: 14px;
      margin: 4px 0 0 0;
    }
    
    .result-summary {
      color: #374151;
      font-size: 14px;
      line-height: 1.5;
      margin: 8px 0 0 0;
    }
    
    .result-meta {
      display: flex;
      gap: 16px;
      margin-top: 8px;
      font-size: 12px;
      color: #9ca3af;
    }
    
    .suggestions {
      margin-top: 20px;
    }
    
    .suggestions-title {
      font-weight: 600;
      color: #374151;
      margin-bottom: 12px;
    }
    
    .suggestion-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    
    .suggestion-tag {
      background: #f3f4f6;
      color: #374151;
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 14px;
      cursor: pointer;
      transition: background-color 0.2s;
    }
    
    .suggestion-tag:hover {
      background: #e5e7eb;
    }
    
    .no-results {
      text-align: center;
      color: #6b7280;
      padding: 40px 20px;
    }
    
    .error {
      background: #fef2f2;
      color: #dc2626;
      padding: 12px;
      border-radius: 6px;
      margin-top: 20px;
    }
  `;

  // Dark theme styles
  const DARK_STYLES = `
    .company-search-widget.dark {
      background: #1f2937;
      color: #f9fafb;
    }
    
    .company-search-widget.dark .search-input {
      background: #374151;
      border-color: #4b5563;
      color: #f9fafb;
    }
    
    .company-search-widget.dark .result-item {
      background: #374151;
      border-color: #4b5563;
      color: #f9fafb;
    }
    
    .company-search-widget.dark .result-title {
      color: #f9fafb;
    }
    
    .company-search-widget.dark .result-subtitle {
      color: #d1d5db;
    }
    
    .company-search-widget.dark .result-summary {
      color: #e5e7eb;
    }
    
    .company-search-widget.dark .suggestion-tag {
      background: #4b5563;
      color: #f9fafb;
    }
    
    .company-search-widget.dark .suggestion-tag:hover {
      background: #6b7280;
    }
  `;

  // Widget class
  class CompanySearchWidget {
    constructor(config = {}) {
      this.config = { ...CONFIG, ...config };
      this.container = null;
      this.isLoading = false;
      this.init();
    }

    init() {
      this.injectStyles();
      this.createWidget();
      this.bindEvents();
    }

    injectStyles() {
      if (document.getElementById('company-search-widget-styles')) return;
      
      const styleSheet = document.createElement('style');
      styleSheet.id = 'company-search-widget-styles';
      styleSheet.textContent = STYLES + (this.config.theme === 'dark' ? DARK_STYLES : '');
      document.head.appendChild(styleSheet);
    }

    createWidget() {
      const container = document.getElementById(this.config.containerId);
      if (!container) {
        console.error('Company Search Widget: Container element not found');
        return;
      }

      this.container = container;
      this.container.className = `company-search-widget ${this.config.theme === 'dark' ? 'dark' : ''}`;
      
      this.render();
    }

    render() {
      this.container.innerHTML = `
        <div class="search-container">
          <input 
            type="text" 
            class="search-input" 
            placeholder="${this.config.placeholder}"
            id="search-input"
          />
          <button class="ai-toggle" id="ai-toggle">🤖 AI</button>
          <button class="search-button" id="search-button">Search</button>
        </div>
        <div class="results-container" id="results-container"></div>
        ${this.config.showSuggestions ? this.renderSuggestions() : ''}
      `;
    }

    renderSuggestions() {
      return `
        <div class="suggestions">
          <div class="suggestions-title">Try searching for:</div>
          <div class="suggestion-tags">
            <span class="suggestion-tag" data-search="Sarah">Sarah</span>
            <span class="suggestion-tag" data-search="password">password</span>
            <span class="suggestion-tag" data-search="benefits">benefits</span>
            <span class="suggestion-tag" data-search="Engineering">Engineering</span>
            <span class="suggestion-tag" data-search="security">security</span>
            <span class="suggestion-tag" data-search="expense">expense</span>
            <span class="suggestion-tag" data-search="remote work">remote work</span>
            <span class="suggestion-tag" data-search="Michael">Michael</span>
          </div>
          <div class="suggestions-title" style="margin-top: 16px;">AI Search Examples:</div>
          <div class="suggestion-tags">
            <span class="suggestion-tag ai-search" data-search="Find engineers in San Francisco">Find engineers in San Francisco</span>
            <span class="suggestion-tag ai-search" data-search="Show me security policies">Show me security policies</span>
            <span class="suggestion-tag ai-search" data-search="Who knows React?">Who knows React?</span>
            <span class="suggestion-tag ai-search" data-search="Remote work guidelines">Remote work guidelines</span>
          </div>
        </div>
      `;
    }

    bindEvents() {
      const searchInput = this.container.querySelector('#search-input');
      const searchButton = this.container.querySelector('#search-button');
      const aiToggle = this.container.querySelector('#ai-toggle');
      const suggestionTags = this.container.querySelectorAll('.suggestion-tag');

      let isAIMode = false;

      // AI toggle
      aiToggle.addEventListener('click', () => {
        isAIMode = !isAIMode;
        aiToggle.classList.toggle('active', isAIMode);
        searchInput.placeholder = isAIMode ? 
          'Ask me anything... (e.g., "Find engineers in San Francisco")' : 
          this.config.placeholder;
      });

      // Search on button click
      searchButton.addEventListener('click', () => {
        if (isAIMode) {
          this.aiSearch(searchInput.value);
        } else {
          this.search(searchInput.value);
        }
      });

      // Search on Enter key
      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          if (isAIMode) {
            this.aiSearch(searchInput.value);
          } else {
            this.search(searchInput.value);
          }
        }
      });

      // Search on suggestion click
      suggestionTags.forEach(tag => {
        tag.addEventListener('click', () => {
          const searchTerm = tag.getAttribute('data-search');
          const isAISearch = tag.classList.contains('ai-search');
          searchInput.value = searchTerm;
          
          if (isAISearch) {
            isAIMode = true;
            aiToggle.classList.add('active');
            this.aiSearch(searchTerm);
          } else {
            this.search(searchTerm);
          }
        });
      });
    }

    async search(query) {
      if (!query.trim()) {
        this.showResults([]);
        return;
      }

      this.setLoading(true);

      try {
        const response = await fetch(`${this.config.apiEndpoint}/search?q=${encodeURIComponent(query)}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        this.showResults(data.results || []);
      } catch (error) {
        console.error('Search error:', error);
        this.showError('Search failed. Please try again.');
      } finally {
        this.setLoading(false);
      }
    }

    async aiSearch(query) {
      if (!query.trim()) {
        this.showResults([]);
        return;
      }

      this.setLoading(true);

      try {
        const response = await fetch(`${this.config.apiEndpoint}/ai/search?q=${encodeURIComponent(query)}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        this.showAIResults(data);
      } catch (error) {
        console.error('AI Search error:', error);
        this.showError('AI search failed. Please try again.');
      } finally {
        this.setLoading(false);
      }
    }

    setLoading(loading) {
      this.isLoading = loading;
      const resultsContainer = this.container.querySelector('#results-container');
      
      if (loading) {
        resultsContainer.innerHTML = '<div class="loading">Searching...</div>';
      }
    }

    showResults(results) {
      const resultsContainer = this.container.querySelector('#results-container');
      
      if (results.length === 0) {
        resultsContainer.innerHTML = '<div class="no-results">No results found. Try a different search term.</div>';
        return;
      }

      const resultsHTML = results.map(result => this.renderResult(result)).join('');
      resultsContainer.innerHTML = resultsHTML;
    }

    showAIResults(data) {
      const resultsContainer = this.container.querySelector('#results-container');
      
      if (data.results.length === 0) {
        resultsContainer.innerHTML = '<div class="no-results">No results found. Try a different search term.</div>';
        return;
      }

      let aiInfo = '';
      if (data.aiProcessed) {
        aiInfo = `
          <div style="background: #f3e8ff; border: 1px solid #c084fc; border-radius: 6px; padding: 12px; margin-bottom: 16px;">
            <div style="font-weight: 600; color: #7c3aed; margin-bottom: 4px;">🤖 AI Understanding</div>
            <div style="font-size: 14px; color: #6b46c1;">
              <strong>Intent:</strong> ${data.aiProcessed.intent} | 
              <strong>Search terms:</strong> ${data.aiProcessed.searchTerms?.join(', ')}
            </div>
          </div>
        `;
      }

      const resultsHTML = data.results.map(result => this.renderResult(result, true)).join('');
      resultsContainer.innerHTML = aiInfo + resultsHTML;
    }

    renderResult(result, isAI = false) {
      const aiBadge = isAI ? '<span style="background: #8b5cf6; color: white; padding: 2px 6px; border-radius: 4px; font-size: 10px; margin-left: 8px;">🤖 AI</span>' : '';
      
      if (result.type === 'employee') {
        return `
          <div class="result-item employee">
            <div class="result-header">
              <img src="${result.headshot_url}" alt="${result.name}" class="result-avatar" />
              <div>
                <h3 class="result-title">${result.name}${aiBadge}</h3>
                <p class="result-subtitle">${result.role} • ${result.department}</p>
              </div>
            </div>
            <p class="result-summary">${result.bio}</p>
            <div class="result-meta">
              <span>📍 ${result.location}</span>
              <span>📧 ${result.email}</span>
              <span>🛠️ ${result.skills.slice(0, 3).join(', ')}</span>
            </div>
          </div>
        `;
      } else {
        return `
          <div class="result-item article">
            <div class="result-header">
              <div class="result-icon">📄</div>
              <div>
                <h3 class="result-title">${result.title}${aiBadge}</h3>
                <p class="result-subtitle">${result.author} • ${result.category}</p>
              </div>
            </div>
            <p class="result-summary">${result.summary}</p>
            <div class="result-meta">
              <span>📅 ${new Date(result.published_date).toLocaleDateString()}</span>
              <span>⏱️ ${result.read_time}</span>
            </div>
          </div>
        `;
      }
    }

    showError(message) {
      const resultsContainer = this.container.querySelector('#results-container');
      resultsContainer.innerHTML = `<div class="error">${message}</div>`;
    }
  }

  // Auto-initialize when DOM is ready
  function initializeWidget() {
    const container = document.getElementById(CONFIG.containerId);
    if (container) {
      new CompanySearchWidget();
    }
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeWidget);
  } else {
    initializeWidget();
  }

  // Export for manual initialization
  window.CompanySearchWidget = CompanySearchWidget;

})();
