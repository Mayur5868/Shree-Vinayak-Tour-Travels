import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BedDouble,
  Calendar,
  Car,
  CheckCircle2,
  Compass,
  FileText,
  MessageCircle,
  Plane,
  ShieldAlert,
  Utensils,
  XCircle,
} from 'lucide-react';
import { useTravel } from '../context/TravelContext';
import { ResilientImage } from '../components/ResilientImage';
import { buildWhatsAppUrl, formatDateReadable, formatINR, setPageSeo } from '../lib/utils';

export const PackageDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { packages, settings } = useTravel();

  const pkg = packages.find((p) => p.slug === slug);

  useEffect(() => {
    if (pkg) {
      setPageSeo(
        pkg.seoTitle || `${pkg.title} | ${settings.companyName}`,
        pkg.seoDescription || (pkg.description || '').slice(0, 155)
      );
    }
  }, [pkg, settings]);

  if (!pkg) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="font-editorial text-3xl font-bold text-[#0b1f3a] mb-3">Package Not Found</h1>
        <p className="text-sm text-slate-600 mb-6">Browse our available domestic and international holiday itineraries.</p>
        <Link to="/packages" className="px-5 py-2.5 bg-[#0b1f3a] text-white text-sm font-semibold rounded-lg">
          View All Packages
        </Link>
      </div>
    );
  }

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: pkg.title,
    description: pkg.description,
    brand: { '@type': 'Brand', name: settings.companyName },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: String(pkg.pricePerPerson),
      availability: 'https://schema.org/InStock',
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 mb-4">
        <Link to="/" className="hover:underline">Home</Link>
        <span className="mx-2">/</span>
        <Link
          to={pkg.category === 'Domestic' ? '/domestic-tours' : '/international-tours'}
          className="hover:underline"
        >
          {pkg.category} Tours
        </Link>
        <span className="mx-2">/</span>
        <span className="text-slate-800">{pkg.title}</span>
      </nav>

      {/* Top Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-8">
          <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/9]">
            <ResilientImage
              src={pkg.featuredImage}
              alt={pkg.title}
              eager
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <div className="text-xs text-slate-500 mb-2">
              <span>{pkg.category}</span>
              <span aria-hidden="true"> · </span>
              <span>{pkg.destinationName}</span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">{pkg.days} Days / {pkg.nights} Nights</span>
              {pkg.isDemo && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="text-amber-700 font-semibold">Sample Package</span>
                </>
              )}
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0b1f3a] mb-4">
              {pkg.title}
            </h1>
            <p className="text-slate-700 leading-relaxed">{pkg.description}</p>
          </div>

          {/* Core Logistics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0284c7] mb-1">
                <BedDouble className="w-4 h-4" />
                <span>Accommodation</span>
              </div>
              <p className="text-sm text-slate-700">{pkg.hotelCategory || 'Curated 3-Star / 4-Star Stays'}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0284c7] mb-1">
                <Utensils className="w-4 h-4" />
                <span>Meals</span>
              </div>
              <p className="text-sm text-slate-700">{pkg.mealInfo || 'Daily Breakfast Included'}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0284c7] mb-1">
                <Car className="w-4 h-4" />
                <span>Transport</span>
              </div>
              <p className="text-sm text-slate-700">{pkg.transportDetails || 'Private AC Transfers'}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0284c7] mb-1">
                <Compass className="w-4 h-4" />
                <span>Sightseeing</span>
              </div>
              <p className="text-sm text-slate-700">{pkg.sightseeingInfo || 'Guided Key Attractions'}</p>
            </div>
          </div>

          {/* Day-wise Itinerary */}
          {pkg.itinerary && pkg.itinerary.length > 0 && (
            <section>
              <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a] mb-4">
                Day-Wise Itinerary
              </h2>
              <div className="space-y-4">
                {pkg.itinerary.map((item) => (
                  <div key={item.day} className="bg-white border border-slate-200 rounded-xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="font-mono text-xs font-semibold text-[#0284c7] tabular-nums">
                        Day {String(item.day).padStart(2, '0')}
                      </span>
                      <span className="text-xs text-slate-500">
                        {[item.meals && `Meals: ${item.meals}`, item.stay && `Stay: ${item.stay}`]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0b1f3a] mb-1.5">{item.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Inclusions & Exclusions */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-[#0b1f3a] mb-4">Inclusions</h2>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {(pkg.inclusions || []).map((inc, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-[#0b1f3a] mb-4">Exclusions</h2>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {(pkg.exclusions || []).map((exc, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>{exc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* International Requirements */}
          {pkg.category === 'International' && (
            <section className="bg-slate-100 border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-editorial text-xl font-bold text-[#0b1f3a]">
                  International Travel &amp; Visa Information
                </h2>
                {pkg.visaLastVerified && (
                  <span className="text-xs text-slate-600 tabular-nums">
                    Last verified: {pkg.visaLastVerified}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-700">
                {pkg.visaInfo && (
                  <div>
                    <div className="font-semibold text-[#0b1f3a] inline-flex items-center gap-1.5 mb-1">
                      <ShieldAlert className="w-4 h-4 text-amber-600" />
                      <span>Visa Rules</span>
                    </div>
                    <p>{pkg.visaInfo}</p>
                  </div>
                )}
                {pkg.passportRequirements && (
                  <div>
                    <div className="font-semibold text-[#0b1f3a] inline-flex items-center gap-1.5 mb-1">
                      <FileText className="w-4 h-4 text-[#0284c7]" />
                      <span>Passport Requirements</span>
                    </div>
                    <p>{pkg.passportRequirements}</p>
                  </div>
                )}
                {pkg.flightInfo && (
                  <div>
                    <div className="font-semibold text-[#0b1f3a] inline-flex items-center gap-1.5 mb-1">
                      <Plane className="w-4 h-4 text-[#0284c7]" />
                      <span>Flight Information</span>
                    </div>
                    <p>{pkg.flightInfo}</p>
                  </div>
                )}
                {pkg.insuranceInfo && (
                  <div>
                    <div className="font-semibold text-[#0b1f3a] mb-1">Travel Insurance &amp; Currency</div>
                    <p>
                      {pkg.insuranceInfo} {pkg.currencyInfo ? `Local Currency: ${pkg.currencyInfo}` : ''}
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>

        {/* Sticky Booking Sidebar */}
        <aside className="bg-white border border-slate-200 rounded-xl p-6 lg:sticky lg:top-24 space-y-5">
          <div>
            <div className="text-xs text-slate-500">Package Price Per Adult</div>
            <div className="text-3xl font-bold text-[#0b1f3a] tabular-nums">
              {formatINR(pkg.pricePerPerson)}
            </div>
            {pkg.childPrice ? (
              <div className="text-xs text-slate-500 tabular-nums mt-1">
                Child price: {formatINR(pkg.childPrice)} · Min {pkg.minTravellers || 2} travellers
              </div>
            ) : null}
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Advance Booking Amount</span>
              <span className="font-bold text-[#0b1f3a] tabular-nums">{formatINR(pkg.advanceAmount)} / person</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Duration</span>
              <span className="font-medium text-slate-800 tabular-nums">{pkg.days} Days / {pkg.nights} Nights</span>
            </div>
            {pkg.remainingPaymentInfo && (
              <p className="text-xs text-slate-500 pt-1">{pkg.remainingPaymentInfo}</p>
            )}
          </div>

          {pkg.availableDates && pkg.availableDates.length > 0 && (
            <div className="border-t border-slate-200 pt-4">
              <div className="text-xs font-semibold text-slate-700 mb-2 inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#0284c7]" />
                <span>Upcoming Available Dates</span>
              </div>
              <div className="flex flex-wrap gap-2 text-xs text-slate-600 tabular-nums">
                {pkg.availableDates.map((d) => (
                  <span key={d} className="bg-slate-100 px-2.5 py-1 rounded">
                    {formatDateReadable(d)}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3 pt-2">
            <Link
              to={`/book?package=${encodeURIComponent(pkg.id)}`}
              className="w-full inline-flex items-center justify-center px-5 py-3 bg-amber-400 hover:bg-amber-300 text-[#0b1f3a] text-sm font-bold rounded-lg transition-colors"
            >
              Book This Package Now
            </Link>
            <Link
              to={`/custom-tour?destination=${encodeURIComponent(pkg.destinationName)}`}
              className="w-full inline-flex items-center justify-center px-5 py-2.5 bg-[#0b1f3a] hover:bg-[#132e54] text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Customize This Itinerary
            </Link>
            <a
              href={buildWhatsAppUrl(
                `Hello Shree Vinayak Tour and Travels, I am interested in "${pkg.title}" (${pkg.days}D/${pkg.nights}N). Please share booking details.`,
                settings.whatsappNumber
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Enquire on WhatsApp</span>
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
};
