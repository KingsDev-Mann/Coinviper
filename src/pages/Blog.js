import React from 'react';

const Blog = () => {
  const articles = [
    {
      id: 1,
      title: "Understanding Cryptocurrency Market Trends",
      excerpt: "Learn how to analyze market trends and make informed trading decisions...",
      author: "Sarah Johnson",
      date: "October 29, 2025",
      category: "Trading",
      image: "https://source.unsplash.com/random/800x600/?cryptocurrency"
    },
    {
      id: 2,
      title: "Security Best Practices for Crypto Trading",
      excerpt: "Essential security measures every trader should implement...",
      author: "Michael Chen",
      date: "October 28, 2025",
      category: "Security",
      image: "https://source.unsplash.com/random/800x600/?security"
    },
    {
      id: 3,
      title: "The Future of DeFi and Trading",
      excerpt: "Exploring the revolutionary potential of decentralized finance...",
      author: "John Smith",
      date: "October 27, 2025",
      category: "DeFi",
      image: "https://source.unsplash.com/random/800x600/?blockchain"
    }
  ];

  return (
    <div className="page-container">
      <div className="page-content">
        <section className="blog-hero">
          <h1>CoinViper Blog</h1>
          <p className="subtitle">Insights, Updates, and Trading Tips</p>
        </section>

        <section className="blog-content">
          <div className="blog-grid">
            {articles.map(article => (
              <article key={article.id} className="blog-card">
                <div className="blog-image">
                  <img src={article.image} alt={article.title} />
                  <span className="category-tag">{article.category}</span>
                </div>
                <div className="blog-details">
                  <h2>{article.title}</h2>
                  <p>{article.excerpt}</p>
                  <div className="article-meta">
                    <span className="author">{article.author}</span>
                    <span className="date">{article.date}</span>
                  </div>
                  <button className="read-more">Read More</button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="blog-sidebar">
          <div className="categories">
            <h3>Categories</h3>
            <ul>
              <li>Trading Tips</li>
              <li>Market Analysis</li>
              <li>Security</li>
              <li>DeFi</li>
              <li>News</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Blog;