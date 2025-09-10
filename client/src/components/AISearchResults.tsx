import React, { useState } from 'react';
import { SearchResult } from '../types';
import { UserIcon, MapPinIcon, CalendarIcon, BookOpenIcon, CogIcon, ShieldCheckIcon, CurrencyDollarIcon, BriefcaseIcon, SparklesIcon } from '@heroicons/react/24/outline';

interface AISearchResultsProps {
  results: SearchResult & {
    aiProcessed?: any;
    aiRelevance?: boolean;
  };
}

const AISearchResults: React.FC<AISearchResultsProps> = ({ results }) => {
  const [expandedSummaries, setExpandedSummaries] = useState<Set<string>>(new Set());

  const getCategoryIcon = (category: string, size: string = 'h-8 w-8') => {
    const iconClass = `${size} text-primary-600`;
    
    switch (category) {
      case 'IT Support':
        return <CogIcon className={iconClass} />;
      case 'HR':
        return <BriefcaseIcon className={iconClass} />;
      case 'Finance':
        return <CurrencyDollarIcon className={iconClass} />;
      case 'Security':
        return <ShieldCheckIcon className={iconClass} />;
      case 'Engineering':
        return <CogIcon className={iconClass} />;
      case 'Customer Support':
        return <UserIcon className={iconClass} />;
      case 'Project Management':
        return <BriefcaseIcon className={iconClass} />;
      default:
        return <BookOpenIcon className={iconClass} />;
    }
  };

  const getCategoryBadgeColor = (category: string) => {
    switch (category) {
      case 'IT Support':
        return 'bg-blue-100 text-blue-800';
      case 'HR':
        return 'bg-purple-100 text-purple-800';
      case 'Finance':
        return 'bg-green-100 text-green-800';
      case 'Security':
        return 'bg-red-100 text-red-800';
      case 'Engineering':
        return 'bg-indigo-100 text-indigo-800';
      case 'Customer Support':
        return 'bg-yellow-100 text-yellow-800';
      case 'Project Management':
        return 'bg-pink-100 text-pink-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const toggleSummary = async (resultId: string, content: string) => {
    if (expandedSummaries.has(resultId)) {
      setExpandedSummaries(prev => {
        const newSet = new Set(prev);
        newSet.delete(resultId);
        return newSet;
      });
    } else {
      try {
        const response = await fetch('/api/ai/summarize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content, type: 'article' })
        });
        
        if (response.ok) {
          const data = await response.json();
          // Store the summary in the result for future use
          setExpandedSummaries(prev => new Set(prev).add(resultId));
        }
      } catch (error) {
        console.error('Error generating summary:', error);
      }
    }
  };

  if (results.results.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500 text-lg mb-2">No results found</div>
        <p className="text-gray-400">Try rephrasing your search or using different keywords</p>
        {results.aiProcessed && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg max-w-md mx-auto">
            <div className="flex items-center text-blue-700 mb-2">
              <SparklesIcon className="h-5 w-5 mr-2" />
              <span className="font-medium">AI Analysis</span>
            </div>
            <p className="text-sm text-blue-600">
              Intent: {results.aiProcessed.intent} | 
              Search terms: {results.aiProcessed.searchTerms?.join(', ')}
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-900">
          {results.aiRelevance ? (
            <span className="flex items-center">
              <SparklesIcon className="h-6 w-6 text-purple-500 mr-2" />
              AI Search Results for "{results.query}"
            </span>
          ) : (
            `Search Results for "${results.query}"`
          )}
        </h2>
        <span className="text-sm text-gray-500">
          {results.total} result{results.total !== 1 ? 's' : ''}
        </span>
      </div>

      {/* AI Processing Info */}
      {results.aiProcessed && (
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center text-purple-700 mb-2">
            <SparklesIcon className="h-5 w-5 mr-2" />
            <span className="font-medium">AI Understanding</span>
          </div>
          <div className="text-sm text-purple-600 space-y-1">
            <p><strong>Intent:</strong> {results.aiProcessed.intent}</p>
            <p><strong>Search Terms:</strong> {results.aiProcessed.searchTerms?.join(', ')}</p>
            {results.aiProcessed.filters && Object.keys(results.aiProcessed.filters).length > 0 && (
              <p><strong>Filters:</strong> {Object.entries(results.aiProcessed.filters).map(([key, value]) => `${key}: ${value}`).join(', ')}</p>
            )}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {results.results.map((result) => (
          <div key={result.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            {result.type === 'employee' ? (
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <img
                    src={result.headshot_url}
                    alt={result.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-2">
                    <UserIcon className="h-5 w-5 text-primary-600" />
                    <h3 className="text-lg font-semibold text-gray-900">{result.name}</h3>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                      Employee
                    </span>
                    {result.aiRelevance && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        <SparklesIcon className="h-3 w-3 mr-1" />
                        AI Match
                      </span>
                    )}
                  </div>
                  
                  <div className="space-y-1 mb-3">
                    <p className="text-sm font-medium text-gray-900">{result.role}</p>
                    <p className="text-sm text-gray-600">{result.department}</p>
                    <div className="flex items-center text-sm text-gray-500">
                      <MapPinIcon className="h-4 w-4 mr-1" />
                      {result.location}
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-700 mb-3 line-clamp-2">{result.bio}</p>
                  
                  <div className="flex flex-wrap gap-1">
                    {result.skills.slice(0, 4).map((skill, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800"
                      >
                        {skill}
                      </span>
                    ))}
                    {result.skills.length > 4 && (
                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">
                        +{result.skills.length - 4} more
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-primary-100 rounded-lg flex items-center justify-center">
                    {getCategoryIcon(result.category)}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-2">
                    {getCategoryIcon(result.category, 'h-5 w-5')}
                    <h3 className="text-lg font-semibold text-gray-900">{result.title}</h3>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryBadgeColor(result.category)}`}>
                      {result.category}
                    </span>
                    {result.aiRelevance && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        <SparklesIcon className="h-3 w-3 mr-1" />
                        AI Match
                      </span>
                    )}
                  </div>
                  
                  <p className="text-sm text-gray-700 mb-3 line-clamp-2">{result.summary}</p>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center">
                      <UserIcon className="h-4 w-4 mr-1" />
                      {result.author}
                    </div>
                    <div className="flex items-center">
                      <CalendarIcon className="h-4 w-4 mr-1" />
                      {new Date(result.published_date).toLocaleDateString()}
                    </div>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {result.read_time}
                    </span>
                  </div>

                  {/* AI Summary Toggle */}
                  <div className="mt-3">
                    <button
                      onClick={() => toggleSummary(result.id, result.content)}
                      className="text-sm text-purple-600 hover:text-purple-700 flex items-center"
                    >
                      <SparklesIcon className="h-4 w-4 mr-1" />
                      {expandedSummaries.has(result.id) ? 'Hide AI Summary' : 'Get AI Summary'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AISearchResults;
