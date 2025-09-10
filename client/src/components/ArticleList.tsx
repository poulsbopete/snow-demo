import React from 'react';
import { Article } from '../types';
import { ClockIcon, UserIcon, TagIcon } from '@heroicons/react/24/outline';

interface ArticleListProps {
  articles: Article[];
}

const ArticleList: React.FC<ArticleListProps> = ({ articles }) => {
  if (articles.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500 text-lg">No articles found</div>
        <p className="text-gray-400 mt-2">Click "Seed Sample Data" to add sample articles</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {articles.map((article) => (
        <article key={article.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
          <div className="md:flex">
            <div className="md:flex-shrink-0">
              <img
                className="h-48 w-full object-cover md:w-48"
                src={article.image_url}
                alt={article.title}
              />
            </div>
            <div className="p-6 flex-1">
              <div className="flex items-center space-x-4 mb-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                  <TagIcon className="h-3 w-3 mr-1" />
                  {article.category}
                </span>
                <div className="flex items-center text-sm text-gray-500">
                  <ClockIcon className="h-4 w-4 mr-1" />
                  {article.read_time}
                </div>
              </div>
              
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                {article.title}
              </h2>
              
              <p className="text-gray-700 mb-4 line-clamp-3">
                {article.summary}
              </p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center text-sm text-gray-500">
                  <UserIcon className="h-4 w-4 mr-1" />
                  By {article.author}
                </div>
                <div className="text-sm text-gray-500">
                  {new Date(article.published_date).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
};

export default ArticleList;
