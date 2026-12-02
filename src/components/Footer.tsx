import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useTravel } from '../context/TravelContext';
import { buildWhatsAppUrl } from '../lib/utils';

export const Footer: React.FC = () => {
  const { settings, destinations } = useTravel();
  const topDestinations = destinations.slice(0, 6);

  return (
    <footer className="bg-[#0b1f3a] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand & Contact */}
          <div>
            <h2 className="font-editorial text-xl font-bold text-white mb-3">
              {settings.companyName}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-5">
              Curated domestic Indian holidays, international escapes, fixed-departure group tours, and tailor-made itineraries backed by attentive support.
            </p>
            <div className="space-y-2.5 text-sm">
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2.5 text-slate-200 hover:text-amber-300 transition-colors"
              >
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="tabular-nums">{settings.phone}</span>
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-2.5 text-slate-200 hover:text-amber-300 transition-colors"
              >
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{settings.email}</span>
              </a>
              <div className="flex items-start gap-2.5 text-slate-300">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{settings.officeAddress || settings.location}</span>
              </div>
              <a
                href={buildWhatsAppUrl(
                  'Hello Shree Vinayak Tour and Travels, I would like to plan a holiday package.',
                  settings.whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 tracking-wide">
              Explore Packages
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/domestic-tours" className="hover:text-white transition-colors">Domestic Tour Packages</Link></li>
              <li><Link to="/international-tours" className="hover:text-white transition-colors">International Tour Packages</Link></li>
              <li><Link to="/packages" className="hover:text-white transition-colors">All Tour Packages</Link></li>
              <li><Link to="/upcoming-tours" className="hover:text-white transition-colors">Upcoming Group Tours</Link></li>
              <li><Link to="/group-tours" className="hover:text-white transition-colors">Group Departures</Link></li>
              <li><Link to="/custom-tour" className="hover:text-white transition-colors">Customized Tour Packages</Link></li>
              <li><Link to="/book" className="hover:text-white transition-colors">Advance Booking</Link></li>
            </ul>
          </div>

          {/* Column 3: Popular Destinations */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 tracking-wide">
              Popular Destinations
            </h3>
            <ul className="space-y-2.5 text-sm">
              {topDestinations.map((dest) => (
                <li key={dest.id}>
                  <Link
                    to={`/destinations/${dest.slug}`}
                    className="hover:text-white transition-colors"
                  >
                    {dest.name} ({dest.category})
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Resources & Policies */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 tracking-wide">
              Resources &amp; Policies
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/blog" className="hover:text-white transition-colors">Travel Blog</Link></li>
              <li><Link to="/travel-guide" className="hover:text-white transition-colors">Travel Guide</Link></li>
              <li><Link to="/gallery" className="hover:text-white transition-colors">Travel Gallery</Link></li>
              <li><Link to="/reviews" className="hover:text-white transition-colors">Customer Reviews</Link></li>
              <li><Link to="/faqs" className="hover:text-white transition-colors">FAQs</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link to="/admin" className="text-amber-300 hover:text-amber-200 transition-colors">Admin Dashboard</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {settings.companyName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms-and-conditions" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
            <Link to="/cancellation-policy" className="hover:text-white transition-colors">Cancellation &amp; Refund Policy</Link>
            <Link to="/payment-policy" className="hover:text-white transition-colors">Payment Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
