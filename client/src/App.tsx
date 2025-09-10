import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import AISearchBar from './components/AISearchBar';
import SearchResults from './components/SearchResults';
import AISearchResults from './components/AISearchResults';
import SearchSuggestion from './components/SearchSuggestion';
import { SearchResult } from './types';

function App() {
  const [searchResults, setSearchResults] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAISearch, setIsAISearch] = useState(false);

  // Initialize embeddable widget demo
  useEffect(() => {
    const initEmbedWidget = () => {
      // Check if the embed widget script is available
      if (typeof (window as any).CompanySearchWidget !== 'undefined') {
        new (window as any).CompanySearchWidget({
          containerId: 'embed-demo-widget',
          apiEndpoint: '/api',
          theme: 'light',
          placeholder: 'Try the embeddable widget...',
          showSuggestions: true,
          maxResults: 5
        });
      } else {
        // If the script isn't loaded yet, try again in a bit
        setTimeout(initEmbedWidget, 1000);
      }
    };

    // Load the embed widget script
    const script = document.createElement('script');
    script.src = '/embed-widget.js';
    script.onload = initEmbedWidget;
    document.head.appendChild(script);

    return () => {
      // Cleanup
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    setIsAISearch(false);
    
    if (!query.trim()) {
      setSearchResults(null);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      if (response.ok) {
        const results = await response.json();
        setSearchResults(results);
      }
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAISearch = async (query: string) => {
    setSearchQuery(query);
    setIsAISearch(true);
    
    if (!query.trim()) {
      setSearchResults(null);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/ai/search?q=${encodeURIComponent(query)}`);
      if (response.ok) {
        const results = await response.json();
        setSearchResults(results);
      }
    } catch (error) {
      console.error('Error in AI search:', error);
    } finally {
      setLoading(false);
    }
  };

  const seedData = async () => {
    try {
      const response = await fetch('/api/seed', { method: 'POST' });
      if (response.ok) {
        alert('Sample data seeded successfully!');
      }
    } catch (error) {
      console.error('Error seeding data:', error);
      alert('Error seeding data');
    }
  };

  const copyCodeSnippet = () => {
    const codeSnippet = `<div id="company-search-widget"></div>
<script src="https://your-cloudfront-domain.com/embed-widget.js"></script>`;
    
    navigator.clipboard.writeText(codeSnippet).then(() => {
      alert('Code copied to clipboard!');
    }).catch(() => {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = codeSnippet;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert('Code copied to clipboard!');
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onSeedData={seedData} />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Company Search
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Search across employees, documents, and internal resources
          </p>
        </div>

        <div className="max-w-2xl mx-auto mb-8">
          <AISearchBar onSearch={handleSearch} onAISearch={handleAISearch} value={searchQuery} />
        </div>

        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        )}

        {searchResults && (
          isAISearch ? (
            <AISearchResults results={searchResults} />
          ) : (
            <SearchResults results={searchResults} />
          )
        )}

        {!searchResults && !loading && (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg mb-4">
              Start typing to search your company data
            </div>
            <p className="text-gray-400 mb-8">
              Search for people, documents, projects, or any internal content
            </p>
            
            <div className="max-w-4xl mx-auto">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Try These Searches</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                <SearchSuggestion 
                  title="People" 
                  suggestions={['Sarah', 'Michael', 'Emily', 'David', 'Lisa']} 
                  onSearch={handleSearch} 
                />
                <SearchSuggestion 
                  title="Departments" 
                  suggestions={['Engineering', 'Product', 'Design', 'Marketing', 'Data Science']} 
                  onSearch={handleSearch} 
                />
                <SearchSuggestion 
                  title="Knowledge Base" 
                  suggestions={['password', 'benefits', 'expense', 'security', 'remote work']} 
                  onSearch={handleSearch} 
                />
                <SearchSuggestion 
                  title="AI Search Examples" 
                  suggestions={['Find engineers in San Francisco', 'Show me security policies', 'Who knows React?', 'Remote work guidelines']} 
                  onSearch={handleAISearch} 
                />
              </div>
            </div>
          </div>
        )}

        {/* Embeddable Widget Section */}
        <div className="mt-16 pt-16 border-t border-gray-200">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              🔌 Embed This Search
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Add this search functionality to your own website with just a few lines of code
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Live Demo */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Live Demo</h3>
              <p className="text-sm text-gray-600 mb-4">
                This is the actual embeddable widget running on this page:
              </p>
              <div id="embed-demo-widget" className="min-h-[300px]"></div>
            </div>

            {/* Code Snippet */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Copy This Code</h3>
              <p className="text-sm text-gray-600 mb-4">
                Add these lines to your HTML page:
              </p>
              
              <div className="bg-gray-900 rounded-lg p-4 text-sm font-mono text-green-400 overflow-x-auto">
                <div className="text-gray-400 mb-2">// 1. Add a container div</div>
                <div className="mb-4">
                  <span className="text-blue-400">&lt;div</span> <span className="text-yellow-300">id</span>=<span className="text-green-300">"company-search-widget"</span><span className="text-blue-400">&gt;&lt;/div&gt;</span>
                </div>
                
                <div className="text-gray-400 mb-2">// 2. Include the widget script</div>
                <div className="mb-4">
                  <span className="text-blue-400">&lt;script</span> <span className="text-yellow-300">src</span>=<span className="text-green-300">"https://your-cloudfront-domain.com/embed-widget.js"</span><span className="text-blue-400">&gt;&lt;/script&gt;</span>
                </div>
                
                <div className="text-gray-400 mb-2">// 3. That's it! Auto-initializes</div>
                <div className="text-gray-500">// Widget will appear automatically</div>
              </div>

              <button 
                onClick={() => copyCodeSnippet()}
                className="mt-4 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                📋 Copy Code
              </button>
            </div>
          </div>

          {/* Advanced Configuration */}
          <div className="mt-8 max-w-4xl mx-auto">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Advanced Configuration</h3>
              <p className="text-sm text-gray-600 mb-4">
                Customize the widget with these options:
              </p>
              
              <div className="bg-gray-900 rounded-lg p-4 text-sm font-mono text-green-400 overflow-x-auto">
                <div className="text-gray-400 mb-2">// Custom configuration</div>
                <div className="mb-2">
                  <span className="text-blue-400">&lt;script&gt;</span>
                </div>
                <div className="ml-4 mb-2">
                  <span className="text-purple-400">new</span> <span className="text-yellow-300">CompanySearchWidget</span><span className="text-blue-400">{'({'}</span>
                </div>
                <div className="ml-8 mb-1">
                  <span className="text-yellow-300">apiEndpoint:</span> <span className="text-green-300">'https://your-api.com/api'</span><span className="text-blue-400">,</span>
                </div>
                <div className="ml-8 mb-1">
                  <span className="text-yellow-300">theme:</span> <span className="text-green-300">'dark'</span><span className="text-blue-400">,</span>
                </div>
                <div className="ml-8 mb-1">
                  <span className="text-yellow-300">placeholder:</span> <span className="text-green-300">'Search your company...'</span><span className="text-blue-400">,</span>
                </div>
                <div className="ml-8 mb-1">
                  <span className="text-yellow-300">showSuggestions:</span> <span className="text-orange-400">true</span><span className="text-blue-400">,</span>
                </div>
                <div className="ml-8 mb-2">
                  <span className="text-yellow-300">maxResults:</span> <span className="text-orange-400">20</span>
                </div>
                <div className="ml-4 mb-2">
                  <span className="text-blue-400">{'});'}</span>
                </div>
                <div>
                  <span className="text-blue-400">&lt;/script&gt;</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
