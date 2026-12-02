import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const primaryLinks = [
    { label: 'Domestic', to: '/domestic-tours' },
    { label: 'International', to: '/international-tours' },
    { label: 'Upcoming Tours', to: '/upcoming-tours' },
    { label: 'Group Tours', to: '/group-tours' },
    { label: 'Custom Trip', to: '/custom-tour' },
  ];

  const allDrawerLinks = [
    { label: 'Home', to: '/' },
    { label: 'Domestic Tours', to: '/domestic-tours' },
    { label: 'International Tours', to: '/international-tours' },
    { label: 'All Packages', to: '/packages' },
    { label: 'Upcoming Tours', to: '/upcoming-tours' },
    { label: 'Group Tours', to: '/group-tours' },
    { label: 'Custom Tour Packages', to: '/custom-tour' },
    { label: 'Travel Blog', to: '/blog' },
    { label: 'Travel Guide', to: '/travel-guide' },
    { label: 'Gallery', to: '/gallery' },
    { label: 'Customer Reviews', to: '/reviews' },
    { label: 'FAQs', to: '/faqs' },
    { label: 'About Us', to: '/about' },
    { label: 'Contact Us', to: '/contact' },
    { label: 'Admin Portal', to: '/admin' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <Link
          to="/"
          className="font-editorial text-lg sm:text-xl font-bold tracking-tight text-[#0b1f3a] whitespace-nowrap shrink-0"
        >
          Shree Vinayak Tour &amp; Travels
        </Link>

        {/* Zone 2: 5 concise single-line text links */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
          {primaryLinks.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                  active
                    ? 'border-[#0284c7] text-[#0b1f3a] font-semibold'
                    : 'border-transparent hover:text-[#0b1f3a] hover:border-slate-300'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA + mobile drawer button */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/book"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-[#0b1f3a] bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Book Now
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
            {allDrawerLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === link.to
                    ? 'bg-slate-100 text-[#0b1f3a] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-slate-200 flex gap-3">
            <Link
              to="/book"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center px-4 py-2.5 bg-amber-400 text-[#0b1f3a] font-semibold text-sm rounded-lg"
            >
              Book Now
            </Link>
            <Link
              to="/enquiry"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center px-4 py-2.5 bg-[#0b1f3a] text-white font-semibold text-sm rounded-lg"
            >
              Custom Enquiry
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
