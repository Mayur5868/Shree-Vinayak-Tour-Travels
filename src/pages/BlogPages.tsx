import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useTravel } from '../context/TravelContext';
import { ResilientImage } from '../components/ResilientImage';
import { PackageCard } from '../components/PackageCard';
import { buildWhatsAppUrl, formatDateReadable, setPageSeo } from '../lib/utils';

const BLOG_CATEGORIES = [
  'All',
  'Travel Tips',
  'Destination Guides',
  'Budget Travel',
  'International Travel',
  'Domestic Travel',
  'Honeymoon Travel',
  'Family Holidays',
  'Adventure Travel',
  'Visa Guides',
  'Travel Safety',
];

export const BlogListPage: React.FC = () => {
  const { blogs } = useTravel();
  const [category, setCategory] = useState('All');

  useEffect(() => {
    setPageSeo(
      'Travel Blog & Destination Guides | Shree Vinayak Tour and Travels',
      'Read seasonal destination guides, visa checklists, honeymoon tips, and travel safety insights.'
    );
  }, []);

  const visible = blogs.filter(
    (b) => category === 'All' || b.category === category || (b.tags || []).includes(category)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">
          Stories, Visa Checklists &amp; Route Advice
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0b1f3a]">
          Travel Blog
        </h1>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-8">
        {BLOG_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
              category === cat
                ? 'bg-[#0b1f3a] text-white border-[#0b1f3a]'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
          No articles published under this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visible.map((post) => (
            <article key={post.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
              <Link to={`/blog/${post.slug}`} className="aspect-[4/3] block bg-slate-100 overflow-hidden">
                <ResilientImage
                  src={post.featuredImage}
                  alt={post.title}
                  className="w-full h-full object-cover"
                />
              </Link>
              <div className="p-5 flex-1 flex flex-col">
                <div className="text-xs text-slate-500 mb-2">
                  <span>{post.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="tabular-nums">{formatDateReadable(post.publishedAt)}</span>
                </div>
                <h2 className="text-lg font-bold text-[#0b1f3a] mb-2 leading-snug">
                  <Link to={`/blog/${post.slug}`} className="hover:text-[#0284c7]">
                    {post.title}
                  </Link>
                </h2>
                <p className="text-sm text-slate-600 line-clamp-3 mb-4 flex-1">{post.excerpt}</p>
                <Link to={`/blog/${post.slug}`} className="text-xs font-semibold text-[#0284c7] hover:underline">
                  Read full guide →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export const BlogDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { blogs, packages, settings } = useTravel();

  const post = blogs.find((b) => b.slug === slug);

  useEffect(() => {
    if (post) {
      setPageSeo(
        post.seoTitle || `${post.title} | ${settings.companyName}`,
        post.seoDescription || post.excerpt
      );
    }
  }, [post, settings]);

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-editorial text-3xl font-bold text-[#0b1f3a] mb-3">Article Not Found</h1>
        <Link to="/blog" className="px-5 py-2.5 bg-[#0b1f3a] text-white text-sm font-semibold rounded-lg">
          Back to Blog
        </Link>
      </div>
    );
  }

  const related = packages.filter((p) => (post.relatedPackageIds || []).includes(p.id));
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    author: { '@type': 'Organization', name: post.author },
    datePublished: post.publishedAt,
    description: post.excerpt,
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 mb-4">
        <Link to="/" className="hover:underline">Home</Link>
        <span className="mx-2">/</span>
        <Link to="/blog" className="hover:underline">Travel Blog</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-800">{post.title}</span>
      </nav>

      <div className="text-xs text-slate-500 mb-2">
        <span>{post.category}</span>
        <span aria-hidden="true"> · </span>
        <span>{post.author}</span>
        <span aria-hidden="true"> · </span>
        <span className="tabular-nums">{formatDateReadable(post.publishedAt)}</span>
      </div>

      <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0b1f3a] mb-6">
        {post.title}
      </h1>

      <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 mb-8 bg-slate-100">
        <ResilientImage
          src={post.featuredImage}
          alt={post.title}
          eager
          className="w-full h-full object-cover"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4 text-slate-700 leading-relaxed whitespace-pre-line">
        {post.content}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
        <div className="text-xs text-slate-500">
          Tags: {(post.tags || [post.category]).join(' · ')}
        </div>
        <a
          href={buildWhatsAppUrl(
            `Hello Shree Vinayak Tour and Travels, I read "${post.title}" and would like itinerary pricing.`,
            settings.whatsappNumber
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Discuss on WhatsApp</span>
        </a>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a] mb-5">
            Related Tour Packages
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {related.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
