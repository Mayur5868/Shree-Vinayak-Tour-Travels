import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, Check, Mail, MapPin, MessageCircle, Search, Star, Users } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useTravel } from '../context/TravelContext';
import { db } from '../lib/firebase';
import { buildWhatsAppUrl, formatDateReadable, formatINR, setPageSeo } from '../lib/utils';
import { IMG_HERO_KASHMIR } from '../data/seedCatalog';
import { ResilientImage } from '../components/ResilientImage';
import { PackageCard } from '../components/PackageCard';

export const HomePage: React.FC = () => {
  const {
    settings,
    destinations,
    packages,
    upcomingTours,
    offers,
    reviews,
    gallery,
    blogs,
  } = useTravel();
  const navigate = useNavigate();

  const [searchDestination, setSearchDestination] = useState('');
  const [searchDate, setSearchDate] = useState('');
  const [searchTravellers, setSearchTravellers] = useState('2');
  const [searchBudget, setSearchBudget] = useState('');
  const [searchType, setSearchType] = useState('');

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [newsletterMessage, setNewsletterMessage] = useState('');

  useEffect(() => {
    setPageSeo(
      settings.seoTitle || 'Shree Vinayak Tour and Travels – Domestic & International Tour Packages',
      settings.seoDescription ||
        'Discover domestic Indian holiday packages, international vacations, upcoming group departures, and custom travel planning.'
    );
  }, [settings]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchDestination.trim()) params.set('destination', searchDestination.trim());
    if (searchDate) params.set('date', searchDate);
    if (searchTravellers) params.set('travellers', searchTravellers);
    if (searchBudget) params.set('budget', searchBudget);
    if (searchType) params.set('type', searchType);
    navigate(`/packages?${params.toString()}`);
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterStatus('error');
      setNewsletterMessage('Please enter a valid email address.');
      return;
    }
    setNewsletterStatus('submitting');
    try {
      const subId = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await setDoc(doc(db, 'newsletter', subId), {
        email: trimmed,
        createdAt: serverTimestamp(),
      });
      setNewsletterStatus('success');
      setNewsletterMessage('Subscribed. Seasonal tour departures and offers will arrive in your inbox.');
      setNewsletterEmail('');
    } catch {
      setNewsletterStatus('error');
      setNewsletterMessage('Unable to subscribe right now. Please try again.');
    }
  };

  const popularDestinations = destinations.slice(0, 6);
  const domesticPackages = packages.filter((p) => p.category === 'Domestic').slice(0, 3);
  const internationalPackages = packages.filter((p) => p.category === 'International').slice(0, 3);
  const featuredUpcoming = upcomingTours.slice(0, 3);

  const whyChooseUs = [
    {
      num: '01',
      title: 'Affordable Packages',
      desc: 'Direct hotel and transport contracts across India, Dubai, Southeast Asia, and Europe keep pricing competitive without cutting corners.',
    },
    {
      num: '02',
      title: 'Customized Itineraries',
      desc: 'Adjust hotels, travel dates, sightseeing pace, and vegetarian or Jain meal preferences around your family or group.',
    },
    {
      num: '03',
      title: 'Experienced Travel Support',
      desc: 'Dedicated trip coordinators on phone and WhatsApp (+91 9099455155) from itinerary planning until you return home.',
    },
    {
      num: '04',
      title: 'Transparent Pricing',
      desc: 'Clear itemized inclusions, exclusions, advance payment schedules, and GST terms upfront—no hidden surprises.',
    },
    {
      num: '05',
      title: 'Customer Satisfaction',
      desc: 'Verified hotel inspections, punctual airport pickups, and licensed local drivers across every domestic and global route.',
    },
    {
      num: '06',
      title: 'Reliable Travel Assistance',
      desc: 'Flight options, visa documentation guidance, travel insurance support, and smooth schedule updates in one place.',
    },
  ];

  const bookingSteps = [
    { step: '01', title: 'Select Destination', desc: 'Explore domestic states or international cities.' },
    { step: '02', title: 'Choose Package', desc: 'Pick a curated holiday or upcoming group departure.' },
    { step: '03', title: 'Submit Enquiry or Booking', desc: 'Reserve seats online or customize your route.' },
    { step: '04', title: 'Confirm Your Trip', desc: 'Verify advance payment and receive your vouchers.' },
    { step: '05', title: 'Enjoy Your Journey', desc: 'Travel comfortably with 24/7 coordinator support.' },
  ];

  return (
    <div>
      {/* B. Hero Section */}
      <section className="relative min-h-[580px] lg:min-h-[640px] flex items-center bg-[#0b1f3a]">
        <ResilientImage
          src={IMG_HERO_KASHMIR}
          alt="Dal Lake in Kashmir at golden hour – Shree Vinayak Tour and Travels"
          eager
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#071426]/75 via-[#0b1f3a]/65 to-[#071426]/85" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="max-w-3xl mb-10">
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-amber-300 mb-3">
              Domestic Holidays · International Tours · Fixed Group Departures
            </p>
            <h1 className="font-editorial text-3xl sm:text-5xl lg:text-[3.5rem] font-bold text-white leading-[1.1] mb-4">
              {settings.heroHeadline || 'Your Journey Begins With Shree Vinayak Tour and Travels'}
            </h1>
            <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              {settings.heroSubtitle || 'Discover Incredible Destinations and Unforgettable Experiences'}
            </p>
          </div>

          {/* Search Travel Form */}
          <form
            onSubmit={handleHeroSearch}
            className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 shadow-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
          >
            <div>
              <label htmlFor="hero-dest" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Destination
              </label>
              <input
                id="hero-dest"
                type="text"
                value={searchDestination}
                onChange={(e) => setSearchDestination(e.target.value)}
                placeholder="Kashmir, Dubai, Bali..."
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
              />
            </div>

            <div>
              <label htmlFor="hero-date" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Travel Date
              </label>
              <input
                id="hero-date"
                type="date"
                value={searchDate}
                onChange={(e) => setSearchDate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
              />
            </div>

            <div>
              <label htmlFor="hero-travellers" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Travellers
              </label>
              <select
                id="hero-travellers"
                value={searchTravellers}
                onChange={(e) => setSearchTravellers(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
              >
                <option value="1">1 Traveller</option>
                <option value="2">2 Travellers</option>
                <option value="4">4 Travellers</option>
                <option value="6">6+ Group</option>
              </select>
            </div>

            <div>
              <label htmlFor="hero-budget" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Max Budget / Person
              </label>
              <select
                id="hero-budget"
                value={searchBudget}
                onChange={(e) => setSearchBudget(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
              >
                <option value="">Any Budget</option>
                <option value="20000">Up to ₹20,000</option>
                <option value="35000">Up to ₹35,000</option>
                <option value="60000">Up to ₹60,000</option>
                <option value="150000">Up to ₹1,50,000</option>
              </select>
            </div>

            <div>
              <label htmlFor="hero-type" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Travel Type
              </label>
              <select
                id="hero-type"
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
              >
                <option value="">All Tours</option>
                <option value="Domestic">Domestic</option>
                <option value="International">International</option>
                <option value="Group">Group Tour</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full px-4 py-2.5 bg-[#0b1f3a] hover:bg-[#132e54] text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Search className="w-4 h-4" />
              <span>Search Packages</span>
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-6 text-xs sm:text-sm text-slate-200">
            <Link to="/custom-tour" className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-semibold">
              <span>Request a Custom Itinerary</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={buildWhatsAppUrl('Hello Shree Vinayak Tour and Travels, I need help choosing a tour package.', settings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-white"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              <span className="tabular-nums">WhatsApp {settings.phone}</span>
            </a>
          </div>
        </div>
      </section>

      {/* C. Popular Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">
              Curated Regions Across India &amp; Worldwide
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0b1f3a]">
              Popular Destinations
            </h2>
          </div>
          <Link
            to="/packages"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0b1f3a] hover:text-[#0284c7] whitespace-nowrap"
          >
            <span>Explore all packages</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {popularDestinations.map((dest) => (
            <Link
              key={dest.id}
              to={`/destinations/${dest.slug}`}
              className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-200 border border-slate-200 block"
            >
              <ResilientImage
                src={dest.imageUrl}
                alt={`${dest.name} holiday packages`}
                fallbackTitle={dest.name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <div className="text-xs text-amber-300 font-medium mb-1">
                  {dest.category} · {dest.region}
                </div>
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold leading-tight">{dest.name}</h3>
                    <p className="text-xs text-slate-200 mt-1 line-clamp-1">{dest.tagline}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[11px] text-slate-300">Starting</div>
                    <div className="text-sm font-bold tabular-nums">{formatINR(dest.startingPrice)}</div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* D. Domestic Tour Packages */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">
                Incredible India Holidays
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0b1f3a]">
                Domestic Tour Packages
              </h2>
            </div>
            <Link
              to="/domestic-tours"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0b1f3a] hover:text-[#0284c7] whitespace-nowrap"
            >
              <span>View all domestic tours</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {domesticPackages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </div>
      </section>

      {/* E. International Tour Packages */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">
              Global Journeys &amp; Visa Assistance
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0b1f3a]">
              International Tour Packages
            </h2>
          </div>
          <Link
            to="/international-tours"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0b1f3a] hover:text-[#0284c7] whitespace-nowrap"
          >
            <span>View all international tours</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {internationalPackages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      </section>

      {/* F. Upcoming Tours */}
      <section className="bg-[#0b1f3a] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-amber-300 tracking-wide mb-1">
                Scheduled Group Departures
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-white">
                Upcoming Tours &amp; Live Seat Availability
              </h2>
            </div>
            <Link
              to="/upcoming-tours"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 hover:text-amber-200 whitespace-nowrap"
            >
              <span>All upcoming departures</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredUpcoming.map((tour) => (
              <article
                key={tour.id}
                className="bg-[#132e54] border border-slate-700 rounded-xl p-6 flex flex-col"
              >
                <div className="flex items-center justify-between gap-2 text-xs mb-3">
                  <span className="text-sky-300 font-medium">{tour.destinationName}</span>
                  <span
                    className={`font-semibold px-2 py-0.5 rounded ${
                      tour.status === 'Sold Out'
                        ? 'bg-red-500/20 text-red-200'
                        : tour.status === 'Almost Full' || tour.status === 'Filling Fast'
                        ? 'bg-amber-400/20 text-amber-200'
                        : 'bg-emerald-500/20 text-emerald-200'
                    }`}
                  >
                    {tour.status}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white mb-3 leading-snug">
                  {tour.tourName}
                </h3>

                <div className="space-y-2 text-sm text-slate-300 mb-6">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="tabular-nums">
                      {formatDateReadable(tour.departureDate)} ({tour.totalDays} Days)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="tabular-nums">
                      {tour.availableSeats} of {tour.totalSeats} seats available
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="truncate">{tour.pickupLocation || tour.destinationName}</span>
                  </div>
                </div>

                <div className="mt-auto pt-4 border-t border-slate-700 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs text-slate-300">Per person</div>
                    <div className="text-xl font-bold text-white tabular-nums">
                      {formatINR(tour.pricePerPerson)}
                    </div>
                  </div>
                  <Link
                    to={tour.availableSeats > 0 ? `/book?upcoming=${encodeURIComponent(tour.id)}` : '/enquiry'}
                    className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-[#0b1f3a] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                  >
                    {tour.availableSeats > 0 ? 'Reserve Seat' : 'Join Waitlist'}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* G. Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">
            Our Travel Commitment
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0b1f3a]">
            Why Choose Shree Vinayak Tour and Travels
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8 border-t border-slate-200 pt-8">
          {whyChooseUs.map((item) => (
            <div key={item.num} className="space-y-2">
              <div className="font-mono text-xs font-semibold text-[#0284c7] tabular-nums">
                {item.num}.
              </div>
              <h3 className="text-lg font-semibold text-[#0b1f3a]">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* H. Special Offers */}
      {offers.length > 0 && (
        <section className="bg-amber-50/70 border-y border-amber-200/80 py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold text-amber-800 tracking-wide mb-1">
                  Seasonal Savings
                </p>
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0b1f3a]">
                  Special Offers &amp; Group Privileges
                </h2>
              </div>
              <Link to="/enquiry" className="text-sm font-semibold text-[#0b1f3a] hover:text-[#0284c7]">
                Claim offer via enquiry →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {offers.slice(0, 3).map((offer) => (
                <div key={offer.id} className="bg-white border border-amber-200 rounded-xl p-6 flex flex-col">
                  <div className="text-xs font-semibold text-amber-700 mb-1">
                    {offer.discountText}
                  </div>
                  <h3 className="text-lg font-bold text-[#0b1f3a] mb-2">{offer.title}</h3>
                  <p className="text-sm text-slate-600 mb-4 flex-1">{offer.description}</p>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-[#0b1f3a] bg-slate-100 px-2.5 py-1 rounded">
                      {offer.code}
                    </span>
                    <span className="text-slate-500 tabular-nums">
                      Valid till {formatDateReadable(offer.validUntil)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* I. How Booking Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-10">
          <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">
            Simple 5-Step Process
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0b1f3a]">
            How Booking Works
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {bookingSteps.map((s) => (
            <div key={s.step} className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="font-mono text-sm font-bold text-amber-600 mb-2 tabular-nums">
                {s.step}
              </div>
              <h3 className="text-base font-bold text-[#0b1f3a] mb-1.5">{s.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* J. Customer Testimonials (Verified Approved Reviews Only) */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">
                Verified Guest Experiences
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0b1f3a]">
                Customer Reviews &amp; Ratings
              </h2>
            </div>
            <Link
              to="/reviews"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0b1f3a] hover:text-[#0284c7]"
            >
              <span>Share or read all reviews</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {reviews.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-[#0b1f3a] mb-1">
                  Verified Customer Reviews Appear Here
                </h3>
                <p className="text-sm text-slate-600">
                  We publish only authentic, admin-moderated feedback from travellers who completed a trip with Shree Vinayak Tour and Travels.
                </p>
              </div>
              <Link
                to="/reviews"
                className="px-4 py-2.5 bg-[#0b1f3a] text-white text-sm font-semibold rounded-lg hover:bg-[#132e54] whitespace-nowrap shrink-0"
              >
                Write a Review
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.slice(0, 3).map((rev) => (
                <article key={rev.id} className="bg-slate-50 border border-slate-200 rounded-xl p-6">
                  <div className="flex items-center gap-1 text-amber-500 mb-3" aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-4 h-4 ${idx < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                      />
                    ))}
                  </div>
                  <h3 className="text-base font-bold text-[#0b1f3a] mb-2">{rev.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">{rev.description}</p>
                  <div className="text-xs text-slate-500 border-t border-slate-200 pt-3">
                    <span className="font-semibold text-slate-800">{rev.customerName}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{rev.packageTitle}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* K. Travel Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">
              Destination Frames
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0b1f3a]">
              Travel Gallery
            </h2>
          </div>
          <Link to="/gallery" className="text-sm font-semibold text-[#0b1f3a] hover:text-[#0284c7]">
            View full gallery →
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {gallery.slice(0, 6).map((item) => (
            <Link
              key={item.id}
              to="/gallery"
              className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-200 border border-slate-200"
            >
              <ResilientImage
                src={item.imageUrl}
                alt={item.title}
                fallbackTitle={item.destinationName}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/75 to-transparent text-white">
                <div className="text-xs font-semibold">{item.title}</div>
                <div className="text-[11px] text-slate-200">{item.destinationName}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* L. Latest Travel Blogs */}
      <section className="bg-white border-t border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">
                Destination Guides &amp; Visa Checklists
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0b1f3a]">
                Latest Travel Blogs
              </h2>
            </div>
            <Link to="/blog" className="text-sm font-semibold text-[#0b1f3a] hover:text-[#0284c7]">
              Read all articles →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogs.slice(0, 3).map((post) => (
              <article key={post.id} className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 flex flex-col">
                <Link to={`/blog/${post.slug}`} className="aspect-[4/3] block overflow-hidden bg-slate-200">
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
                  <h3 className="text-base font-bold text-[#0b1f3a] mb-2 leading-snug">
                    <Link to={`/blog/${post.slug}`} className="hover:text-[#0284c7]">
                      {post.title}
                    </Link>
                  </h3>
                  <p className="text-sm text-slate-600 line-clamp-2 mb-4 flex-1">{post.excerpt}</p>
                  <Link to={`/blog/${post.slug}`} className="text-xs font-semibold text-[#0284c7] hover:underline">
                    Read article →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* M. Newsletter Subscription */}
      <section className="bg-slate-100 border-t border-slate-200 py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <Mail className="w-7 h-7 text-[#0284c7] mx-auto mb-3" />
          <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a] mb-2">
            Receive Upcoming Group Departures &amp; Seasonal Offers
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            Subscribe for verified departure dates, early-bird discounts, and new international routes.
          </p>
          <form onSubmit={handleNewsletterSubmit} className="max-w-md mx-auto flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              aria-label="Email address for newsletter"
              className="flex-1 px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
            />
            <button
              type="submit"
              disabled={newsletterStatus === 'submitting'}
              className="px-5 py-2.5 bg-[#0b1f3a] hover:bg-[#132e54] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap disabled:opacity-60"
            >
              {newsletterStatus === 'submitting' ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
          {newsletterStatus === 'success' && (
            <p className="mt-3 text-sm text-emerald-700 inline-flex items-center gap-1.5">
              <Check className="w-4 h-4" />
              <span>{newsletterMessage}</span>
            </p>
          )}
          {newsletterStatus === 'error' && (
            <p className="mt-3 text-sm text-red-600">{newsletterMessage}</p>
          )}
        </div>
      </section>
    </div>
  );
};
