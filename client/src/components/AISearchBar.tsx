import React, { useState, useEffect, useRef } from 'react';
import { MagnifyingGlassIcon, SparklesIcon, XMarkIcon } from '@heroicons/react/24/outline';

interface AISearchBarProps {
  onSearch: (query: string) => void;
  value?: string;
  onAISearch?: (query: string) => void;
}

const AISearchBar: React.FC<AISearchBarProps> = ({ onSearch, value = '', onAISearch }) => {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isAIMode, setIsAIMode] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    if (query.length >= 2) {
      setIsLoadingSuggestions(true);
      
      // Debounce the API call
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      
      debounceRef.current = setTimeout(async () => {
        try {
          const response = await fetch(`/api/ai/suggestions?q=${encodeURIComponent(query)}`);
          if (response.ok) {
            const data = await response.json();
            setSuggestions(data.suggestions || []);
            setShowSuggestions(true);
          }
        } catch (error) {
          console.error('Error fetching suggestions:', error);
        } finally {
          setIsLoadingSuggestions(false);
        }
      }, 300);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAIMode && onAISearch) {
      onAISearch(query);
    } else {
      onSearch(query);
    }
    setShowSuggestions(false);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    if (isAIMode && onAISearch) {
      onAISearch(suggestion);
    } else {
      onSearch(suggestion);
    }
  };

  const handleClear = () => {
    setQuery('');
    onSearch('');
    setShowSuggestions(false);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const toggleAIMode = () => {
    setIsAIMode(!isAIMode);
    setShowSuggestions(false);
  };

  return (
    <div className="relative">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            {isAIMode ? (
              <SparklesIcon className="h-5 w-5 text-purple-500" />
            ) : (
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            )}
          </div>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.length >= 2 && setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            placeholder={isAIMode ? "Ask me anything... (e.g., 'Find engineers in San Francisco')" : "Search employees, articles, or any content..."}
            className={`block w-full pl-10 pr-20 py-3 border rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 transition-colors ${
              isAIMode 
                ? 'border-purple-300 focus:ring-purple-500 focus:border-purple-500' 
                : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500'
            }`}
          />
          
          <div className="absolute inset-y-0 right-0 flex items-center">
            {query && (
              <button
                type="button"
                onClick={handleClear}
                className="pr-3 text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            )}
            
            <button
              type="button"
              onClick={toggleAIMode}
              className={`mr-3 px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                isAIMode
                  ? 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <SparklesIcon className="h-4 w-4 inline mr-1" />
              AI
            </button>
            
            <button
              type="submit"
              className={`mr-3 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                isAIMode
                  ? 'bg-purple-600 hover:bg-purple-700 text-white'
                  : 'bg-primary-600 hover:bg-primary-700 text-white'
              }`}
            >
              Search
            </button>
          </div>
        </div>
      </form>

      {/* AI Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          <div className="px-3 py-2 text-xs font-medium text-gray-500 bg-gray-50 border-b">
            {isLoadingSuggestions ? 'Loading suggestions...' : 'AI Suggestions'}
          </div>
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => handleSuggestionClick(suggestion)}
              className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
            >
              <div className="flex items-center">
                <SparklesIcon className="h-4 w-4 text-purple-500 mr-2" />
                {suggestion}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* AI Mode Indicator */}
      {isAIMode && (
        <div className="mt-2 text-sm text-purple-600 flex items-center">
          <SparklesIcon className="h-4 w-4 mr-1" />
          AI Mode: Ask natural language questions like "Find all engineers who know React"
        </div>
      )}
    </div>
  );
};

export default AISearchBar;
