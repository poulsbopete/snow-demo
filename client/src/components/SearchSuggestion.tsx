import React from 'react';

interface SearchSuggestionProps {
  title: string;
  suggestions: string[];
  onSearch: (query: string) => void;
}

const SearchSuggestion: React.FC<SearchSuggestionProps> = ({ title, suggestions, onSearch }) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h4 className="font-medium text-gray-900 mb-3">{title}</h4>
      <div className="space-y-2">
        {suggestions.map((suggestion, index) => (
          <button
            key={index}
            onClick={() => onSearch(suggestion)}
            className="block w-full text-left px-3 py-2 text-sm text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-colors"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SearchSuggestion;
