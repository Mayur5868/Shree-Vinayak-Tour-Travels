import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useTravel } from '../context/TravelContext';
import { PackageCard } from '../components/PackageCard';
import { setPageSeo } from '../lib/utils';

interface PackagesListPageProps {
  mode: 'all' | 'domestic' | 'international' | 'group';
}

export const PackagesListPage: React.FC<PackagesListPageProps> = ({ mode }) => {
  const { packages, destinations } = useTravel();
  const [searchParams] = useSearchParams();

  const [queryText, setQueryText] = useState(searchParams.get('destination') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    mode === 'domestic'
      ? 'Domestic'
      : mode === 'international'
      ? 'International'
      : searchParams.get('type') === 'Domestic' || searchParams.get('type') === 'International'
      ? searchParams.get('type')!
      : 'All'
  );
  const [groupOnly, setGroupOnly] = useState(mode === 'group' || searchParams.get('type') === 'Group');
  const [maxBudget, setMaxBudget] = useState<string>(searchParams.get('budget') || '');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'days'>('featured');

  const [travellersCount, setTravellersCount] = useState<number>(Number(searchParams.get('travellers') || 0));

  useEffect(() => {
    const destParam = searchParams.get('destination') || '';
    const budgetParam = searchParams.get('budget') || '';
    const typeParam = searchParams.get('type') || '';
    const travParam = Number(searchParams.get('travellers') || 0);

    setQueryText(destParam);
    setMaxBudget(budgetParam);
    setTravellersCount(travParam);

    if (mode === 'domestic') {
      setSelectedCategory('Domestic');
      setGroupOnly(false);
      setPageSeo(
        'Domestic Tour Packages in India | Shree Vinayak Tour and Travels',
        'Explore curated Gujarat, Rajasthan, Kashmir, Kerala, Ladakh, Himachal, and Goa tour packages across India.'
      );
    } else if (mode === 'international') {
      setSelectedCategory('International');
      setGroupOnly(false);
      setPageSeo(
        'International Tour Packages | Shree Vinayak Tour and Travels',
        'Book Dubai, Bali, Thailand, Singapore, Malaysia, and Europe tour packages with visa guidance and hotels.'
      );
    } else if (mode === 'group') {
      setSelectedCategory('All');
      setGroupOnly(true);
      setPageSeo(
        'Group Tour Packages | Shree Vinayak Tour and Travels',
        'Escorted family and corporate group tour packages with fixed departures and tour manager support.'
      );
    } else {
      setSelectedCategory(
        typeParam === 'Domestic' || typeParam === 'International' ? typeParam : 'All'
      );
      setGroupOnly(typeParam === 'Group');
      setPageSeo(
        'All Tour Packages | Shree Vinayak Tour and Travels',
        'Browse all domestic and international tour packages offered by Shree Vinayak Tour and Travels.'
      );
    }
  }, [mode, searchParams]);

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    const budgetCap = maxBudget ? Number(maxBudget) : Infinity;

    const list = packages.filter((pkg) => {
      if (selectedCategory !== 'All' && pkg.category !== selectedCategory) return false;
      if (groupOnly && !pkg.groupTour) return false;
      if (pkg.pricePerPerson > budgetCap) return false;
      if (travellersCount > 0 && pkg.maxTravellers && travellersCount > pkg.maxTravellers) return false;
      if (q) {
        const hay = `${pkg.title} ${pkg.destinationName} ${pkg.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.pricePerPerson - b.pricePerPerson);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.pricePerPerson - a.pricePerPerson);
    if (sortBy === 'days') return [...list].sort((a, b) => a.days - b.days);
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [packages, queryText, selectedCategory, groupOnly, maxBudget, travellersCount, sortBy]);

  const pageTitle =
    mode === 'domestic'
      ? 'Domestic Tour Packages'
      : mode === 'international'
      ? 'International Tour Packages'
      : mode === 'group'
      ? 'Group Tour Packages'
      : 'All Tour Packages';

  const destinationTags = destinations
    .filter((d) => selectedCategory === 'All' || d.category === selectedCategory)
    .slice(0, 12);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">
            Shree Vinayak Tour and Travels
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0b1f3a]">
            {pageTitle}
          </h1>
          <p className="text-sm text-slate-600 mt-2 max-w-2xl">
            Every itinerary can be booked directly online or customized to match your travel dates, hotel category, and departure city.
          </p>
        </div>
        <Link
          to="/custom-tour"
          className="inline-flex items-center justify-center px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-[#0b1f3a] text-sm font-semibold rounded-lg whitespace-nowrap shrink-0"
        >
          Request Custom Itinerary
        </Link>
      </div>

      {/* Destination quick links */}
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-600">
        <span className="font-semibold text-slate-800">Destinations:</span>
        {destinationTags.map((d, i) => (
          <React.Fragment key={d.id}>
            <Link to={`/destinations/${d.slug}`} className="hover:text-[#0284c7] underline-offset-2 hover:underline">
              {d.name}
            </Link>
            {i < destinationTags.length - 1 && <span aria-hidden="true">·</span>}
          </React.Fragment>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search destination or package..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {['All', 'Domestic', 'International'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-white text-[#0b1f3a] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <select
          value={maxBudget}
          onChange={(e) => setMaxBudget(e.target.value)}
          aria-label="Filter by maximum budget"
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
        >
          <option value="">All Budgets</option>
          <option value="20000">Under ₹20,000</option>
          <option value="35000">Under ₹35,000</option>
          <option value="50000">Under ₹50,000</option>
          <option value="150000">Under ₹1,50,000</option>
        </select>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-500 shrink-0" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort packages"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
          >
            <option value="featured">Featured First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="days">Duration</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <h2 className="text-lg font-bold text-[#0b1f3a] mb-2">No packages match your current filters</h2>
          <p className="text-sm text-slate-600 mb-5">
            Reset filters or tell us your preferred dates and budget for a bespoke itinerary.
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQueryText('');
                setSelectedCategory('All');
                setGroupOnly(false);
                setMaxBudget('');
              }}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset Filters
            </button>
            <Link
              to="/custom-tour"
              className="px-4 py-2 bg-[#0b1f3a] text-white rounded-lg text-sm font-semibold hover:bg-[#132e54]"
            >
              Request Custom Quote
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
};
