import React from 'react';
import { SearchResult } from '../types';
import { UserIcon, MapPinIcon, CalendarIcon, BookOpenIcon, CogIcon, ShieldCheckIcon, CurrencyDollarIcon, BriefcaseIcon } from '@heroicons/react/24/outline';

interface SearchResultsProps {
  results: SearchResult;
}

const SearchResults: React.FC<SearchResultsProps> = ({ results }) => {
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

  if (results.results.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500 text-lg mb-2">No results found</div>
        <p className="text-gray-400">Try different keywords or check your spelling</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-900">
          Search Results for "{results.query}"
        </h2>
        <span className="text-sm text-gray-500">
          {results.total} result{results.total !== 1 ? 's' : ''}
        </span>
      </div>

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
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchResults;
