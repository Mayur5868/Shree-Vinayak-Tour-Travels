import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, CloudSun, Coins, Globe, MessageCircle, ShieldCheck } from 'lucide-react';
import { useTravel } from '../context/TravelContext';
import { ResilientImage } from '../components/ResilientImage';
import { PackageCard } from '../components/PackageCard';
import { buildWhatsAppUrl, formatINR, setPageSeo } from '../lib/utils';

export const DestinationDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { destinations, packages, settings } = useTravel();

  const destination = destinations.find((d) => d.slug === slug);

  useEffect(() => {
    if (destination) {
      setPageSeo(
        destination.seoTitle || `${destination.name} Tour Packages | ${settings.companyName}`,
        destination.seoDescription || destination.description.slice(0, 155)
      );
    }
  }, [destination, settings]);

  if (!destination) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="font-editorial text-3xl font-bold text-[#0b1f3a] mb-3">Destination Not Found</h1>
        <p className="text-sm text-slate-600 mb-6">Explore our full collection of domestic and international tours.</p>
        <Link to="/packages" className="px-5 py-2.5 bg-[#0b1f3a] text-white text-sm font-semibold rounded-lg">
          Browse All Packages
        </Link>
      </div>
    );
  }

  const matchingPackages = packages.filter(
    (p) =>
      p.destinationId === destination.id ||
      p.destinationName.toLowerCase().includes(destination.name.toLowerCase()) ||
      destination.name.toLowerCase().includes(p.destinationName.toLowerCase())
  );

  return (
    <div>
      {/* Destination Banner */}
      <section className="relative h-80 sm:h-96 bg-[#0b1f3a]">
        <ResilientImage
          src={destination.imageUrl}
          alt={destination.name}
          eager
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/85 via-[#071426]/45 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-10 text-white">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-200 mb-2">
            <Link to="/" className="hover:underline">Home</Link>
            <span className="mx-2">/</span>
            <Link
              to={destination.category === 'Domestic' ? '/domestic-tours' : '/international-tours'}
              className="hover:underline"
            >
              {destination.category} Tours
            </Link>
            <span className="mx-2">/</span>
            <span>{destination.name}</span>
          </nav>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold mb-2">{destination.name} Tour Packages</h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl">{destination.tagline}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mb-14">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a] mb-3">
                Overview &amp; Travel Highlights
              </h2>
              <p className="text-slate-700 leading-relaxed">{destination.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0b1f3a] mb-1.5">
                  <Calendar className="w-4 h-4 text-[#0284c7]" />
                  <span>Best Time to Visit</span>
                </div>
                <p className="text-sm text-slate-600">{destination.bestTimeToVisit || 'Year-round seasonal departures'}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0b1f3a] mb-1.5">
                  <CloudSun className="w-4 h-4 text-[#0284c7]" />
                  <span>Weather Overview</span>
                </div>
                <p className="text-sm text-slate-600">{destination.weatherInfo || 'Check seasonal packing guide before departure.'}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0b1f3a] mb-1.5">
                  <Coins className="w-4 h-4 text-[#0284c7]" />
                  <span>Local Currency</span>
                </div>
                <p className="text-sm text-slate-600">{destination.currencyInfo || 'Indian Rupee (INR)'}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0b1f3a] mb-1.5">
                  <Globe className="w-4 h-4 text-[#0284c7]" />
                  <span>Region</span>
                </div>
                <p className="text-sm text-slate-600">{destination.region} ({destination.category})</p>
              </div>
            </div>

            {destination.category === 'International' && destination.visaInfo && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-base font-bold text-[#0b1f3a] inline-flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#0284c7]" />
                    <span>Visa &amp; Entry Advisory</span>
                  </h3>
                  {destination.visaLastVerified && (
                    <span className="text-xs text-slate-500 tabular-nums">
                      Last verified: {destination.visaLastVerified}
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{destination.visaInfo}</p>
              </div>
            )}
          </div>

          <aside className="bg-white border border-slate-200 rounded-xl p-6 h-fit">
            <div className="text-xs text-slate-500 mb-1">Packages starting from</div>
            <div className="text-3xl font-bold text-[#0b1f3a] tabular-nums mb-4">
              {formatINR(destination.startingPrice)}
            </div>
            <p className="text-xs text-slate-600 mb-6">
              Per person on twin-sharing basis. Custom departures available from Ahmedabad, Mumbai, Delhi, and all major Indian cities.
            </p>
            <div className="space-y-3">
              <Link
                to={`/custom-tour?destination=${encodeURIComponent(destination.name)}`}
                className="w-full inline-flex items-center justify-center px-4 py-2.5 bg-[#0b1f3a] hover:bg-[#132e54] text-white text-sm font-semibold rounded-lg transition-colors"
              >
                Plan Custom {destination.name} Trip
              </Link>
              <a
                href={buildWhatsAppUrl(
                  `Hello Shree Vinayak Tour and Travels, please share ${destination.name} tour package options.`,
                  settings.whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp {destination.name} Desk</span>
              </a>
            </div>
          </aside>
        </div>

        {/* Matching Packages */}
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a] mb-6">
            Available {destination.name} Tour Packages
          </h2>
          {matchingPackages.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
              <p className="text-sm text-slate-600 mb-4">
                We design bespoke itineraries for {destination.name} based on your travel dates and hotel tier.
              </p>
              <Link
                to={`/custom-tour?destination=${encodeURIComponent(destination.name)}`}
                className="inline-flex px-5 py-2.5 bg-amber-400 text-[#0b1f3a] text-sm font-semibold rounded-lg"
              >
                Request Bespoke Quote
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {matchingPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
