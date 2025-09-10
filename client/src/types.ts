export interface Employee {
  id: string;
  type: 'employee';
  name: string;
  email: string;
  department: string;
  role: string;
  location: string;
  start_date: string;
  bio: string;
  skills: string[];
  headshot_url: string;
  aiRelevance?: boolean;
}

export interface Article {
  id: string;
  type: 'article';
  title: string;
  summary: string;
  content: string;
  author: string;
  published_date: string;
  category: string;
  read_time: string;
  image_url: string;
  aiRelevance?: boolean;
}

export interface SearchResult {
  query: string;
  total: number;
  results: (Employee | Article)[];
  aiProcessed?: {
    searchTerms: string[];
    filters: Record<string, any>;
    intent: string;
  };
  aiRelevance?: boolean;
}

export interface Highlight {
  [key: string]: string[];
}
