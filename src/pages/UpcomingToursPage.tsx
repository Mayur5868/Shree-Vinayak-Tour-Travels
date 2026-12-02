import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, MessageCircle, Users } from 'lucide-react';
import { useTravel } from '../context/TravelContext';
import { ResilientImage } from '../components/ResilientImage';
import { buildWhatsAppUrl, formatDateReadable, formatINR, setPageSeo } from '../lib/utils';

export const UpcomingToursPage: React.FC = () => {
  const { upcomingTours, settings } = useTravel();
  const [filterScope, setFilterScope] = useState<'All' | 'Domestic' | 'International'>('All');

  useEffect(() => {
    setPageSeo(
      'Upcoming Group Tours & Fixed Departures | Shree Vinayak Tour and Travels',
      'Check live seat availability, departure dates, and advance booking options for upcoming domestic and international group tours.'
    );
  }, []);

  const visibleTours = upcomingTours.filter(
    (t) => filterScope === 'All' || t.category === filterScope
  );

  const statusBadgeClass = (status: string) => {
    if (status === 'Sold Out' || status === 'Cancelled') return 'bg-red-100 text-red-800 border-red-200';
    if (status === 'Almost Full' || status === 'Filling Fast') return 'bg-amber-100 text-amber-800 border-amber-200';
    if (status === 'Completed') return 'bg-slate-200 text-slate-700 border-slate-300';
    return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">
            Fixed-Date Escorted Departures
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0b1f3a]">
            Upcoming Tours &amp; Seat Availability
          </h1>
          <p className="text-sm text-slate-600 mt-2 max-w-2xl">
            Remaining seats update from verified confirmed bookings. Reserve your seats early with an advance deposit to lock departure rates.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
          {(['All', 'Domestic', 'International'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterScope(tab)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                filterScope === tab
                  ? 'bg-white text-[#0b1f3a] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {visibleTours.map((tour) => {
          const canBook =
            tour.availableSeats > 0 &&
            tour.status !== 'Sold Out' &&
            tour.status !== 'Cancelled' &&
            tour.status !== 'Completed';

          return (
            <article
              key={tour.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"
            >
              <div className="lg:col-span-4 aspect-[4/3] lg:aspect-auto bg-slate-100">
                <ResilientImage
                  src={tour.featuredImage}
                  alt={tour.tourName}
                  fallbackTitle={tour.destinationName}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="lg:col-span-8 p-6 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                    <div className="text-xs text-slate-500">
                      <span>{tour.category || 'Group Tour'}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{tour.destinationName}</span>
                      {tour.isDemo && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="text-amber-700 font-semibold">Sample Departure</span>
                        </>
                      )}
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded border ${statusBadgeClass(tour.status)}`}>
                      {tour.status}
                    </span>
                  </div>

                  <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a] mb-3">
                    {tour.tourName}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm text-slate-700 mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#0284c7] shrink-0" />
                      <span className="tabular-nums">{formatDateReadable(tour.departureDate)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#0284c7] shrink-0" />
                      <span className="tabular-nums">{tour.totalDays} Days</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#0284c7] shrink-0" />
                      <span className="tabular-nums font-semibold">
                        {tour.availableSeats} / {tour.totalSeats} seats left
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#0284c7] shrink-0" />
                      <span className="truncate">{tour.pickupLocation || tour.destinationName}</span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1">
                    {tour.accommodationDetails && <p>Accommodation: {tour.accommodationDetails}</p>}
                    {tour.groupInfo && <p>Group Info: {tour.groupInfo}</p>}
                    {tour.remainingPaymentDeadline && (
                      <p className="tabular-nums">
                        Final balance deadline: {formatDateReadable(tour.remainingPaymentDeadline)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-baseline gap-6">
                    <div>
                      <div className="text-xs text-slate-500">Price per person</div>
                      <div className="text-2xl font-bold text-[#0b1f3a] tabular-nums">
                        {formatINR(tour.pricePerPerson)}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500">Advance deposit</div>
                      <div className="text-base font-semibold text-slate-700 tabular-nums">
                        {formatINR(tour.advanceAmount)}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={buildWhatsAppUrl(
                        `Hello Shree Vinayak Tour and Travels, I want to check seat availability for "${tour.tourName}" departing ${tour.departureDate}.`,
                        settings.whatsappNumber
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded-lg"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-600" />
                      <span>WhatsApp</span>
                    </a>
                    {canBook ? (
                      <Link
                        to={`/book?upcoming=${encodeURIComponent(tour.id)}`}
                        className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-[#0b1f3a] text-sm font-bold rounded-lg transition-colors whitespace-nowrap"
                      >
                        Reserve Seat Now
                      </Link>
                    ) : (
                      <Link
                        to={`/custom-tour?destination=${encodeURIComponent(tour.destinationName)}`}
                        className="px-5 py-2.5 bg-[#0b1f3a] text-white text-sm font-semibold rounded-lg"
                      >
                        Request Next Batch
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
