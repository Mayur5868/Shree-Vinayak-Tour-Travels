import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useTravel } from '../context/TravelContext';
import { db } from '../lib/firebase';
import { buildWhatsAppUrl, formatINR, generateReferenceId, setPageSeo } from '../lib/utils';

export const CustomEnquiryPage: React.FC = () => {
  const { settings, user, destinations } = useTravel();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState(1);

  // Step 1: Travel Information
  const [travelScope, setTravelScope] = useState<'Domestic' | 'International'>('Domestic');
  const [destination, setDestination] = useState(searchParams.get('destination') || '');
  const [startingCity, setStartingCity] = useState('Ahmedabad');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [flexibleDates, setFlexibleDates] = useState(false);

  // Step 2: Traveller Details (store raw string for smooth typing, clamp on blur/validate)
  const [adultsInput, setAdultsInput] = useState('2');
  const [childrenInput, setChildrenInput] = useState('0');
  const [infantsInput, setInfantsInput] = useState('0');
  const [groupType, setGroupType] = useState<'Family' | 'Couple' | 'Friends' | 'Solo' | 'Corporate'>('Family');

  // Step 3: Budget
  const [budgetInput, setBudgetInput] = useState('25000');
  const [budgetTier, setBudgetTier] = useState<'Economy' | 'Standard' | 'Premium' | 'Luxury'>('Standard');

  // Step 4: Preferences
  const [hotelCategory, setHotelCategory] = useState('4-Star Deluxe');
  const [transportPreference, setTransportPreference] = useState('Private AC Innova / Sedan');
  const [mealsPreference, setMealsPreference] = useState('Breakfast & Dinner (Veg / Jain Option)');
  const [sightseeingPreference, setSightseeingPreference] = useState('Balanced Mix of Heritage & Leisure');
  const [adventureActivities, setAdventureActivities] = useState(false);
  const [honeymoonArrangements, setHoneymoonArrangements] = useState(false);
  const [specialRequests, setSpecialRequests] = useState('');

  // Step 5: Contact Info
  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const prefilledUidRef = useRef<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedEnquiryId, setSubmittedEnquiryId] = useState<string | null>(null);

  const adults = Math.max(1, Math.min(100, Math.floor(Number(adultsInput) || 0)));
  const children = Math.max(0, Math.min(50, Math.floor(Number(childrenInput) || 0)));
  const infants = Math.max(0, Math.min(20, Math.floor(Number(infantsInput) || 0)));
  const budgetPerPerson = Math.max(0, Math.floor(Number(budgetInput) || 0));
  const totalEstimatedBudget = (adults + children) * Math.max(5000, budgetPerPerson);

  useEffect(() => {
    setPageSeo(
      'Custom Tour Packages & Travel Enquiry | Shree Vinayak Tour and Travels',
      'Design a tailored domestic or international holiday in 5 easy steps with custom hotels, flights, meals, and sightseeing.'
    );
  }, []);

  // Sync URL query param (?destination=...) if navigated with a preset destination
  useEffect(() => {
    const destParam = searchParams.get('destination');
    if (destParam) {
      setDestination(destParam);
      const matched = destinations.find(
        (d) => d.name.toLowerCase() === destParam.trim().toLowerCase()
      );
      if (matched) {
        setTravelScope(matched.category);
      }
    }
  }, [searchParams, destinations]);

  // Prefill contact info only once per signed-in user so user can freely edit/clear fields
  useEffect(() => {
    if (user && prefilledUidRef.current !== user.uid) {
      prefilledUidRef.current = user.uid;
      setCustomerName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const validateStep = (s: number): boolean => {
    setErrorMsg('');
    if (s === 1) {
      if (!destination.trim() || !startingCity.trim() || !startDate) {
        setErrorMsg('Please enter preferred destination, starting city, and travel start date.');
        return false;
      }
      if (endDate && endDate < startDate) {
        setErrorMsg('Travel end date cannot be earlier than the start date.');
        return false;
      }
    }
    if (s === 2) {
      const rawAdults = Math.floor(Number(adultsInput) || 0);
      if (rawAdults < 1 || rawAdults > 100) {
        setErrorMsg('Please enter between 1 and 100 adult travellers.');
        return false;
      }
    }
    if (s === 3) {
      if (budgetPerPerson < 5000) {
        setErrorMsg('Minimum estimated budget per person is ₹5,000.');
        return false;
      }
    }
    if (s === 5) {
      const mobileDigits = mobile.replace(/\D/g, '');
      if (
        !customerName.trim() ||
        mobileDigits.length < 10 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ) {
        setErrorMsg('Please enter your full name, a valid 10+ digit mobile number, and a valid email address.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((prev) => Math.min(5, prev + 1));
    }
  };

  const handlePrev = () => {
    setErrorMsg('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // If user pressed Enter inside an input on Steps 1-4, advance to the next step safely
    if (step < 5) {
      handleNext();
      return;
    }

    if (!validateStep(1)) {
      setStep(1);
      return;
    }
    if (!validateStep(2)) {
      setStep(2);
      return;
    }
    if (!validateStep(3)) {
      setStep(3);
      return;
    }
    if (!validateStep(5)) return;

    setSubmitting(true);
    try {
      const enqId = generateReferenceId('SVT-ENQ');
      const docId = `enq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const payload = {
        enquiryId: enqId,
        customerUid: user?.emailVerified ? user.uid : '',
        travelScope,
        destination: destination.trim().slice(0, 140),
        startingCity: startingCity.trim().slice(0, 120),
        startDate,
        endDate,
        flexibleDates,
        adults,
        children,
        infants,
        groupType,
        budgetPerPerson,
        totalBudget: totalEstimatedBudget,
        budgetTier,
        hotelCategory,
        transportPreference,
        mealsPreference,
        sightseeingPreference,
        adventureActivities,
        honeymoonArrangements,
        specialRequests: specialRequests.trim().slice(0, 1500),
        customerName: customerName.trim().slice(0, 140),
        mobile: mobile.trim().slice(0, 30),
        whatsapp: (whatsapp || mobile).trim().slice(0, 30),
        email: email.trim().toLowerCase().slice(0, 200),
        message: message.trim().slice(0, 1500),
        status: 'New',
        createdAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'enquiries', docId), payload);

      fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'enquiry',
          recipientEmail: payload.email,
          subject: `Custom Travel Enquiry (${enqId}) – ${payload.destination}`,
          summaryLines: [
            `Enquiry ID: ${enqId}`,
            `Customer: ${payload.customerName} (${payload.mobile})`,
            `Destination: ${payload.destination} (${payload.travelScope})`,
            `Dates: ${startDate} to ${endDate || 'Flexible'}`,
            `Travellers: ${adults} Adults, ${children} Children, ${infants} Infants (${groupType})`,
            `Budget Tier: ${budgetTier} (${formatINR(totalEstimatedBudget)} est.)`,
          ],
        }),
      }).catch(() => {});

      setSubmittedEnquiryId(enqId);
    } catch (err) {
      console.error('Enquiry submit error:', err);
      setErrorMsg('Unable to submit enquiry right now. Please verify your entries and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedEnquiryId) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
          <h1 className="font-editorial text-3xl font-bold text-[#0b1f3a] mb-2">
            Thank You for Your Travel Enquiry
          </h1>
          <p className="text-sm text-slate-600 mb-4">
            Enquiry ID: <span className="font-mono font-bold text-[#0b1f3a]">{submittedEnquiryId}</span>
          </p>
          <p className="text-sm text-slate-600 mb-6">
            Our destination specialist will prepare a custom itinerary for <strong>{destination}</strong> and contact you via your preferred channel.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={buildWhatsAppUrl(
                `Hello Shree Vinayak Tour and Travels, my Custom Enquiry ID is ${submittedEnquiryId} for ${destination} (${adults} Adults, starting ${startDate}).`,
                settings.whatsappNumber
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-lg"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send Enquiry on WhatsApp</span>
            </a>
            <Link
              to="/packages"
              className="px-5 py-2.5 border border-slate-300 text-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-50"
            >
              Browse Packages
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const stepsMeta = [
    '01. Travel Info',
    '02. Travellers',
    '03. Budget',
    '04. Preferences',
    '05. Contact',
  ];

  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">
          Tailored Domestic &amp; International Itineraries
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0b1f3a]">
          Customized Tour Enquiry
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          Share your preferred destination, group size, budget, and hotel style to receive a personalized quotation.
        </p>
      </div>

      {/* Stepper Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-6">
        {stepsMeta.map((label, idx) => {
          const stepNum = idx + 1;
          const active = step === stepNum;
          const done = step > stepNum;
          return (
            <button
              key={label}
              type="button"
              onClick={() => {
                if (stepNum < step) {
                  setErrorMsg('');
                  setStep(stepNum);
                }
              }}
              className={`px-3 py-2 rounded-lg text-xs font-semibold text-left border transition-colors ${
                active
                  ? 'bg-[#0b1f3a] text-white border-[#0b1f3a]'
                  : done
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 cursor-pointer'
                  : 'bg-white text-slate-500 border-slate-200'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} noValidate className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-editorial text-xl font-bold text-[#0b1f3a]">Step 1: Travel Information</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Where do you want to travel?</label>
              <div className="inline-flex p-1 bg-slate-100 rounded-lg">
                {(['Domestic', 'International'] as const).map((scope) => (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => setTravelScope(scope)}
                    className={`px-4 py-2 text-xs font-semibold rounded-md ${
                      travelScope === scope ? 'bg-white text-[#0b1f3a] shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    {scope}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="enq-dest" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Preferred Destination *
                </label>
                <input
                  id="enq-dest"
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g., Kashmir, Kerala, Dubai, Bali, Switzerland"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="enq-city" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Starting City *
                </label>
                <input
                  id="enq-city"
                  type="text"
                  required
                  value={startingCity}
                  onChange={(e) => setStartingCity(e.target.value)}
                  placeholder="e.g., Ahmedabad, Mumbai, Delhi"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="enq-start" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Travel Start Date *
                </label>
                <input
                  id="enq-start"
                  type="date"
                  min={todayIso}
                  required
                  value={startDate}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setStartDate(nextStart);
                    if (endDate && nextStart && endDate < nextStart) {
                      setEndDate(nextStart);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="enq-end" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Travel End Date
                </label>
                <input
                  id="enq-end"
                  type="date"
                  min={startDate || todayIso}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={flexibleDates}
                onChange={(e) => setFlexibleDates(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>My travel dates are flexible by +/- 3 days</span>
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h2 className="font-editorial text-xl font-bold text-[#0b1f3a]">Step 2: Traveller Details</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label htmlFor="enq-adults" className="block text-xs font-semibold text-slate-700 mb-1.5">Adults</label>
                <input
                  id="enq-adults"
                  type="number"
                  min={1}
                  max={100}
                  value={adultsInput}
                  onChange={(e) => setAdultsInput(e.target.value)}
                  onBlur={() => setAdultsInput(String(Math.max(1, Math.min(100, Math.floor(Number(adultsInput) || 1)))))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="enq-children" className="block text-xs font-semibold text-slate-700 mb-1.5">Children</label>
                <input
                  id="enq-children"
                  type="number"
                  min={0}
                  max={50}
                  value={childrenInput}
                  onChange={(e) => setChildrenInput(e.target.value)}
                  onBlur={() => setChildrenInput(String(Math.max(0, Math.min(50, Math.floor(Number(childrenInput) || 0)))))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="enq-infants" className="block text-xs font-semibold text-slate-700 mb-1.5">Infants</label>
                <input
                  id="enq-infants"
                  type="number"
                  min={0}
                  max={20}
                  value={infantsInput}
                  onChange={(e) => setInfantsInput(e.target.value)}
                  onBlur={() => setInfantsInput(String(Math.max(0, Math.min(20, Math.floor(Number(infantsInput) || 0)))))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Traveller Type</label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {(['Family', 'Couple', 'Friends', 'Solo', 'Corporate'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setGroupType(type)}
                    className={`py-2.5 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                      groupType === type
                        ? 'bg-[#0b1f3a] text-white border-[#0b1f3a]'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h2 className="font-editorial text-xl font-bold text-[#0b1f3a]">Step 3: Budget Planning</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="enq-bpp" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Budget Per Person (INR)
                </label>
                <input
                  id="enq-bpp"
                  type="number"
                  min={5000}
                  step={1000}
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  onBlur={() => setBudgetInput(String(Math.max(5000, Math.floor(Number(budgetInput) || 5000))))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                <div className="text-xs text-slate-500">Total Estimated Trip Budget</div>
                <div className="text-2xl font-bold text-[#0b1f3a] tabular-nums">
                  {formatINR(totalEstimatedBudget)}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Package Comfort Tier</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['Economy', 'Standard', 'Premium', 'Luxury'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setBudgetTier(tier)}
                    className={`py-2.5 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                      budgetTier === tier
                        ? 'bg-[#0b1f3a] text-white border-[#0b1f3a]'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="font-editorial text-xl font-bold text-[#0b1f3a]">Step 4: Travel Preferences</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="enq-hotel" className="block text-xs font-semibold text-slate-700 mb-1.5">Hotel Category</label>
                <select
                  id="enq-hotel"
                  value={hotelCategory}
                  onChange={(e) => setHotelCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option>3-Star Comfort</option>
                  <option>4-Star Deluxe</option>
                  <option>5-Star Luxury</option>
                  <option>Heritage / Boutique Resorts</option>
                </select>
              </div>
              <div>
                <label htmlFor="enq-trans" className="block text-xs font-semibold text-slate-700 mb-1.5">Transport Preference</label>
                <select
                  id="enq-trans"
                  value={transportPreference}
                  onChange={(e) => setTransportPreference(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option>Private AC Innova / Sedan</option>
                  <option>Tempo Traveller (Group)</option>
                  <option>Flight + Private Transfers</option>
                  <option>Train + Cab Transfers</option>
                </select>
              </div>
              <div>
                <label htmlFor="enq-meals" className="block text-xs font-semibold text-slate-700 mb-1.5">Meal Preference</label>
                <select
                  id="enq-meals"
                  value={mealsPreference}
                  onChange={(e) => setMealsPreference(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option>Breakfast &amp; Dinner (Veg / Jain Option)</option>
                  <option>Breakfast Only</option>
                  <option>All Meals (Breakfast, Lunch &amp; Dinner)</option>
                  <option>Room Only</option>
                </select>
              </div>
              <div>
                <label htmlFor="enq-sight" className="block text-xs font-semibold text-slate-700 mb-1.5">Sightseeing Pace</label>
                <select
                  id="enq-sight"
                  value={sightseeingPreference}
                  onChange={(e) => setSightseeingPreference(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option>Balanced Mix of Heritage &amp; Leisure</option>
                  <option>Full Sightseeing &amp; Guided Tours</option>
                  <option>Relaxed Slow-Paced Retreat</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adventureActivities}
                  onChange={(e) => setAdventureActivities(e.target.checked)}
                />
                <span>Include Adventure Activities</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={honeymoonArrangements}
                  onChange={(e) => setHoneymoonArrangements(e.target.checked)}
                />
                <span>Honeymoon Arrangements</span>
              </label>
            </div>

            <div>
              <label htmlFor="enq-req" className="block text-xs font-semibold text-slate-700 mb-1.5">Special Requests</label>
              <textarea
                id="enq-req"
                rows={3}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Flight inclusions, senior citizen assistance, room preferences..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="font-editorial text-xl font-bold text-[#0b1f3a]">Step 5: Contact Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="enq-name" className="block text-xs font-semibold text-slate-700 mb-1.5">Your Full Name *</label>
                <input
                  id="enq-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="enq-mobile" className="block text-xs font-semibold text-slate-700 mb-1.5">Mobile Number *</label>
                <input
                  id="enq-mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="enq-wa" className="block text-xs font-semibold text-slate-700 mb-1.5">WhatsApp Number</label>
                <input
                  id="enq-wa"
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="Same as mobile if blank"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="enq-email" className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address *</label>
                <input
                  id="enq-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div>
              <label htmlFor="enq-msg" className="block text-xs font-semibold text-slate-700 mb-1.5">Additional Message</label>
              <textarea
                id="enq-msg"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Any specific dates, flight timings, or questions..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
          {step > 1 ? (
            <button
              type="button"
              onClick={handlePrev}
              className="px-5 py-2.5 border border-slate-300 text-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-50"
            >
              Previous
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-6 py-2.5 bg-[#0b1f3a] hover:bg-[#132e54] text-white text-sm font-semibold rounded-lg"
            >
              Continue
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-amber-400 hover:bg-amber-300 text-[#0b1f3a] text-sm font-bold rounded-lg disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Custom Enquiry'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
