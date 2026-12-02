import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { TourPackage } from '../types/travel';
import { formatINR } from '../lib/utils';
import { ResilientImage } from './ResilientImage';

interface PackageCardProps {
  pkg: TourPackage;
}

export const PackageCard: React.FC<PackageCardProps> = ({ pkg }) => {
  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      <Link to={`/packages/${pkg.slug}`} className="block relative aspect-[4/3] overflow-hidden bg-slate-100">
        <ResilientImage
          src={pkg.featuredImage}
          alt={pkg.title}
          fallbackTitle={pkg.destinationName}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white font-medium">
          <span>{pkg.destinationName}</span>
          <span className="tabular-nums">{pkg.days}D / {pkg.nights}N</span>
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
          <span>{pkg.category}</span>
          <span aria-hidden="true">·</span>
          <span>{pkg.hotelCategory || 'Verified Hotels'}</span>
          {pkg.isDemo && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-amber-700 font-medium">Sample Itinerary</span>
            </>
          )}
        </div>

        <h3 className="text-lg font-semibold text-[#0b1f3a] leading-snug mb-2">
          <Link to={`/packages/${pkg.slug}`} className="hover:text-[#0284c7] transition-colors">
            {pkg.title}
          </Link>
        </h3>

        <p className="text-sm text-slate-600 line-clamp-2 mb-4">
          {pkg.description}
        </p>

        <div className="mt-auto pt-4 border-t border-slate-100 flex items-end justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500">Starting per person</div>
            <div className="text-lg font-bold text-[#0b1f3a] tabular-nums">
              {formatINR(pkg.pricePerPerson)}
            </div>
            <div className="text-xs text-slate-500 tabular-nums">
              Advance {formatINR(pkg.advanceAmount)}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/packages/${pkg.slug}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0b1f3a] border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to={`/book?package=${encodeURIComponent(pkg.id)}`}
              className="inline-flex items-center px-3.5 py-2 text-xs font-semibold text-white bg-[#0b1f3a] hover:bg-[#132e54] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Book
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};
