export interface NewsSite {
  id: string;
  name: string;
  description: string;
  url: string;
  imageUrl: string;
}

export const newsSites: NewsSite[] = [
  {
    id: 'vnexpress',
    name: 'VnExpress International',
    description: "Vietnam's most-read English newspaper",
    url: 'https://e.vnexpress.net/',
    imageUrl: '/news/vnexpress.png',
  },
  {
    id: 'tuoitrenews',
    name: 'Tuoi Tre News',
    description: "English version of Tuoi Tre newspaper",
    url: 'https://tuoitrenews.vn/',
    imageUrl: '/news/tuoitre.png',
  },
  {
    id: 'vietnamnet',
    name: 'VietNamNet',
    description: 'Daily English news from Vietnam',
    url: 'https://vietnamnet.vn/en/',
    imageUrl: '/news/vietnamnet.png',
  },
  {
    id: 'vietnamnews',
    name: 'Vietnam News',
    description: "Vietnam's official English daily",
    url: 'https://vietnamnews.vn/',
    imageUrl: '/news/vietnamnews.png',
  },
];

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  link: string;
  pubDate: string;
  imageUrl?: string;
  source: string;
  sourceId: string;
}

export interface ArticleDetail {
  title: string;
  content: string;
  imageUrl?: string;
  author?: string;
  pubDate?: string;
  source: string;
}
