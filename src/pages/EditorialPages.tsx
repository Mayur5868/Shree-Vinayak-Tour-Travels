import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronDown, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useTravel } from '../context/TravelContext';
import { db } from '../lib/firebase';
import { ResilientImage } from '../components/ResilientImage';
import { IMG_HERO_KASHMIR } from '../data/seedCatalog';
import { buildWhatsAppUrl, generateReferenceId, setPageSeo } from '../lib/utils';
import { QrShareCard } from '../components/QrShareCard';

export const AboutPage: React.FC = () => {
  const { settings } = useTravel();

  useEffect(() => {
    setPageSeo(
      `About Us | ${settings.companyName}`,
      'Learn about Shree Vinayak Tour and Travels—our domestic India expertise, international holiday planning, and customer-first travel support.'
    );
  }, [settings]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">Our Story &amp; Values</p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0b1f3a] mb-4">
          About {settings.companyName}
        </h1>
        <p className="text-base text-slate-700 leading-relaxed">
          {settings.aboutContent}
        </p>
      </div>

      <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
        <ResilientImage
          src={IMG_HERO_KASHMIR}
          alt="Shree Vinayak Tour and Travels – Curated Journeys"
          eager
          className="w-full h-full object-cover"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-bold text-[#0b1f3a] mb-2">Domestic India Specialists</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Comprehensive regional networks across Gujarat, Rajasthan, Kashmir, Ladakh, Himachal, Uttarakhand, Kerala, Goa, Sikkim, and Andaman.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-bold text-[#0b1f3a] mb-2">International Holidays</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Curated land packages, flight guidance, and documentation support for Dubai, Thailand, Bali, Singapore, Maldives, Vietnam, and Europe.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-bold text-[#0b1f3a] mb-2">Direct Human Support</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Reach our coordinators directly at {settings.phone} or {settings.email} without automated ticket loops.
          </p>
        </div>
      </div>
    </div>
  );
};

export const GalleryPage: React.FC = () => {
  const { gallery } = useTravel();
  const [filter, setFilter] = useState<'All' | 'Domestic' | 'International'>('All');

  useEffect(() => {
    setPageSeo(
      'Travel Gallery | Shree Vinayak Tour and Travels',
      'Browse destination highlights from Kashmir, Rajasthan, Kerala, Ladakh, Dubai, and Bali.'
    );
  }, []);

  const visible = gallery.filter((g) => filter === 'All' || g.category === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">Visual Showcase</p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0b1f3a]">Travel Gallery</h1>
        </div>
        <div className="inline-flex p-1 bg-slate-200/70 rounded-lg self-start">
          {(['All', 'Domestic', 'International'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md ${
                filter === tab ? 'bg-white text-[#0b1f3a] shadow-sm' : 'text-slate-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((item) => (
          <figure key={item.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="aspect-[4/3] bg-slate-100">
              <ResilientImage
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="p-4">
              <div className="text-xs text-slate-500 mb-1">
                {item.category} · {item.destinationName}
              </div>
              <div className="font-bold text-[#0b1f3a] text-sm">{item.title}</div>
              {item.caption && <p className="text-xs text-slate-600 mt-1">{item.caption}</p>}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
};

export const TravelGuidePage: React.FC = () => {
  const { destinations } = useTravel();

  useEffect(() => {
    setPageSeo(
      'Travel Guide & Visa Advisories | Shree Vinayak Tour and Travels',
      'Check best seasons to visit, weather, local currencies, and verified international visa advisories.'
    );
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">Essential Trip Planning</p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0b1f3a]">
          Destination Travel Guide
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Seasonal calendars, currency basics, and international entry advisories. Visa rules are reviewed periodically and approval always rests with the destination embassy or immigration authority.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {destinations.map((dest) => (
          <article key={dest.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-editorial text-xl font-bold text-[#0b1f3a]">{dest.name}</h2>
              <span className="text-xs text-slate-500">{dest.category} · {dest.region}</span>
            </div>
            <p className="text-sm text-slate-600">{dest.description}</p>
            <div className="text-xs text-slate-700 space-y-1 pt-2 border-t border-slate-100">
              {dest.bestTimeToVisit && <p><strong>Best Time:</strong> {dest.bestTimeToVisit}</p>}
              {dest.weatherInfo && <p><strong>Weather:</strong> {dest.weatherInfo}</p>}
              {dest.currencyInfo && <p><strong>Currency:</strong> {dest.currencyInfo}</p>}
              {dest.visaInfo && (
                <p>
                  <strong>Visa Info:</strong> {dest.visaInfo}{' '}
                  {dest.visaLastVerified && <span className="text-slate-500">(Verified {dest.visaLastVerified})</span>}
                </p>
              )}
            </div>
            <div className="pt-2">
              <Link to={`/destinations/${dest.slug}`} className="text-xs font-semibold text-[#0284c7] hover:underline">
                Explore {dest.name} packages →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export const FaqsPage: React.FC = () => {
  const { faqs } = useTravel();
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);

  useEffect(() => {
    setPageSeo(
      'Frequently Asked Questions | Shree Vinayak Tour and Travels',
      'Answers on advance booking amounts, custom tour planning, visa documentation, seat availability, and cancellations.'
    );
  }, []);

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">Common Questions</p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0b1f3a]">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="space-y-3">
        {faqs.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div key={faq.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs text-slate-500 mb-0.5">{faq.category}</div>
                  <div className="text-sm sm:text-base font-semibold text-[#0b1f3a]">{faq.question}</div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { settings, user } = useTravel();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentId, setSentId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setPageSeo(
      `Contact Us | ${settings.companyName}`,
      `Call ${settings.phone}, email ${settings.email}, or message us on WhatsApp to plan your next trip.`
    );
  }, [settings]);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name.trim() || !mobile.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter your name, mobile number, and valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      const enqId = generateReferenceId('SVT-CON');
      const docId = `enq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await setDoc(doc(db, 'enquiries', docId), {
        enquiryId: enqId,
        customerUid: user?.emailVerified ? user.uid : '',
        travelScope: 'Domestic',
        destination: 'General Enquiry',
        startingCity: 'India',
        startDate: new Date().toISOString().split('T')[0],
        adults: 2,
        groupType: 'Family',
        budgetTier: 'Standard',
        customerName: name.trim().slice(0, 140),
        mobile: mobile.trim().slice(0, 30),
        whatsapp: mobile.trim().slice(0, 30),
        email: email.trim().toLowerCase().slice(0, 200),
        message: message.trim().slice(0, 1500),
        status: 'New',
        createdAt: serverTimestamp(),
      });
      fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'contact',
          recipientEmail: email.trim(),
          subject: `Contact Message (${enqId}) – ${name.trim()}`,
          summaryLines: [
            `Reference: ${enqId}`,
            `Name: ${name.trim()}`,
            `Mobile: ${mobile.trim()}`,
            `Message: ${message.trim()}`,
          ],
        }),
      }).catch(() => {});
      setSentId(enqId);
      setName('');
      setMobile('');
      setEmail('');
      setMessage('');
    } catch {
      setErrorMsg('Unable to send message right now. Please reach us directly on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">24/7 Travel Desk</p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0b1f3a]">Contact Us</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0b1f3a]">{settings.companyName}</h2>
            <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="flex items-center gap-3 text-sm text-slate-700 hover:text-[#0284c7]">
              <Phone className="w-4 h-4 text-[#0284c7]" />
              <span className="tabular-nums">{settings.phone}</span>
            </a>
            <a href={`mailto:${settings.email}`} className="flex items-center gap-3 text-sm text-slate-700 hover:text-[#0284c7]">
              <Mail className="w-4 h-4 text-[#0284c7]" />
              <span>{settings.email}</span>
            </a>
            <div className="flex items-start gap-3 text-sm text-slate-700">
              <MapPin className="w-4 h-4 text-[#0284c7] shrink-0 mt-0.5" />
              <span>{settings.officeAddress || settings.location}</span>
            </div>
            <a
              href={buildWhatsAppUrl('Hello Shree Vinayak Tour and Travels, I have a travel enquiry.', settings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-lg"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
          <QrShareCard />
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          {sentId ? (
            <div className="text-center py-8">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
              <h2 className="text-xl font-bold text-[#0b1f3a] mb-1">Message Received</h2>
              <p className="text-sm text-slate-600 mb-4">
                Reference: <span className="font-mono font-bold">{sentId}</span>
              </p>
              <button
                type="button"
                onClick={() => setSentId(null)}
                className="px-4 py-2 bg-[#0b1f3a] text-white text-xs font-semibold rounded-lg"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <h2 className="font-editorial text-xl font-bold text-[#0b1f3a]">Send Us a Message</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-name" className="block text-xs font-semibold text-slate-700 mb-1">Name *</label>
                  <input id="c-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
                <div>
                  <label htmlFor="c-mobile" className="block text-xs font-semibold text-slate-700 mb-1">Mobile / WhatsApp *</label>
                  <input id="c-mobile" type="tel" required value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
              </div>
              <div>
                <label htmlFor="c-email" className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
                <input id="c-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label htmlFor="c-msg" className="block text-xs font-semibold text-slate-700 mb-1">Message *</label>
                <textarea id="c-msg" rows={4} required value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}
              <button type="submit" disabled={submitting} className="px-6 py-2.5 bg-[#0b1f3a] hover:bg-[#132e54] text-white text-sm font-semibold rounded-lg disabled:opacity-60">
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export const LegalPolicyPage: React.FC<{
  type: 'privacy' | 'terms' | 'cancellation' | 'payment';
}> = ({ type }) => {
  const { settings } = useTravel();

  const contentMap = {
    privacy: {
      title: 'Privacy Policy',
      sections: [
        {
          heading: '1. Information We Collect',
          body: `${settings.companyName} collects traveller names, phone numbers, WhatsApp contact, email addresses, travel preferences, and passport/ID details solely when submitted via booking, custom enquiry, review, or contact forms.`,
        },
        {
          heading: '2. How Your Data Is Used',
          body: 'Submitted details are used exclusively to prepare holiday quotations, reserve hotels, transport, and group tour seats, process advance payment verification, and deliver booking confirmations.',
        },
        {
          heading: '3. Data Security & Access',
          body: 'Customer booking records and enquiry details are stored securely and restricted strictly to authorized travel agency staff. We never sell or rent traveller contact data to third-party marketers.',
        },
      ],
    },
    terms: {
      title: 'Terms and Conditions',
      sections: [
        {
          heading: '1. Package Pricing & Availability',
          body: 'All quoted tour prices are subject to hotel and airline availability at the time of booking confirmation. Sample itineraries shown on the website may be customized before locking final pricing.',
        },
        {
          heading: '2. International Visas & Documentation',
          body: 'Travelers must hold passports valid for at least 6 months beyond the return date. While we assist with documentation, visa issuance and entry remain strictly at the discretion of the respective embassy or immigration authorities.',
        },
        {
          heading: '3. Itinerary Adjustments',
          body: 'In the event of mountain weather closures, airline schedule changes, or local restrictions, comparable alternate sightseeing or hotel arrangements will be provided.',
        },
      ],
    },
    cancellation: {
      title: 'Cancellation and Refund Policy',
      sections: [
        {
          heading: '1. Standard Cancellation Schedule',
          body: 'Cancellations received 30+ days prior to departure incur non-refundable booking/processing fees plus actual airline/hotel cancellation charges. Cancellations within 15–29 days carry 50% package retention, and under 14 days or no-shows carry 100% retention unless supplier waivers apply.',
        },
        {
          heading: '2. Refund Processing Timeline',
          body: 'Approved refunds are processed to the original bank account or UPI source within 7–14 business days after airline and hotel supplier settlements.',
        },
      ],
    },
    payment: {
      title: 'Payment Policy',
      sections: [
        {
          heading: '1. Advance Deposit & Balance',
          body: 'An advance booking deposit is required per traveller to initiate hotel, houseboat, and transport reservations. Remaining balances must be cleared by the payment due date specified on your booking summary (typically 15–21 days prior to departure).',
        },
        {
          heading: '2. Payment Verification',
          body: 'Bookings paid via UPI or NEFT/IMPS remain in "Advance Pending" status until our accounts desk verifies the transaction reference or uploaded receipt. Verified bookings immediately transition to "Advance Paid" or "Confirmed".',
        },
      ],
    },
  }[type];

  useEffect(() => {
    setPageSeo(
      `${contentMap.title} | ${settings.companyName}`,
      `${contentMap.title} for bookings, enquiries, and holiday packages with ${settings.companyName}.`
    );
  }, [contentMap.title, settings.companyName]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0b1f3a] mb-8">
        {contentMap.title}
      </h1>
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        {contentMap.sections.map((sec) => (
          <section key={sec.heading}>
            <h2 className="text-lg font-bold text-[#0b1f3a] mb-2">{sec.heading}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{sec.body}</p>
          </section>
        ))}
        <div className="pt-4 border-t border-slate-100 text-xs text-slate-500">
          Questions? Contact {settings.email} or call {settings.phone}.
        </div>
      </div>
    </div>
  );
};
