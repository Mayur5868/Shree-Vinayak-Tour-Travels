import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, FileCheck2, MessageCircle, ShieldCheck, Upload } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useTravel } from '../context/TravelContext';
import { db } from '../lib/firebase';
import { buildWhatsAppUrl, formatINR, generateReferenceId, setPageSeo } from '../lib/utils';

export const AdvanceBookingPage: React.FC = () => {
  const { packages, upcomingTours, settings, user, myBookings } = useTravel();
  const [searchParams] = useSearchParams();

  const initialPackageId = searchParams.get('package') || '';
  const initialUpcomingId = searchParams.get('upcoming') || '';

  const [bookingType, setBookingType] = useState<'package' | 'upcoming'>(
    initialUpcomingId ? 'upcoming' : 'package'
  );
  const [selectedPackageId, setSelectedPackageId] = useState(
    initialPackageId || packages[0]?.id || ''
  );
  const [selectedUpcomingId, setSelectedUpcomingId] = useState(
    initialUpcomingId || upcomingTours[0]?.id || ''
  );

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const prefilledUidRef = useRef<string | null>(null);
  const [travelDate, setTravelDate] = useState('');
  const [adultsInput, setAdultsInput] = useState('2');
  const [childrenInput, setChildrenInput] = useState('0');
  const [infantsInput, setInfantsInput] = useState('0');
  const adults = Math.max(1, Math.min(40, Math.floor(Number(adultsInput) || 1)));
  const children = Math.max(0, Math.min(30, Math.floor(Number(childrenInput) || 0)));
  const infants = Math.max(0, Math.min(15, Math.floor(Number(infantsInput) || 0)));
  const [pickupCity, setPickupCity] = useState('Ahmedabad');
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [preferredContact, setPreferredContact] = useState<'WhatsApp' | 'Phone' | 'Email'>('WhatsApp');
  const [transactionRef, setTransactionRef] = useState('');
  const [receiptFileName, setReceiptFileName] = useState('');
  const [receiptError, setReceiptError] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [confirmedSummary, setConfirmedSummary] = useState<{
    title: string;
    total: number;
    advance: number;
    balance: number;
    travellers: number;
  } | null>(null);

  useEffect(() => {
    setPageSeo(
      'Advance Tour Booking | Shree Vinayak Tour and Travels',
      'Reserve your domestic, international, or upcoming group tour with transparent advance booking calculation.'
    );
  }, []);

  const selectedPackage = useMemo(
    () => packages.find((p) => p.id === selectedPackageId) || packages[0],
    [packages, selectedPackageId]
  );

  const selectedUpcoming = useMemo(
    () => upcomingTours.find((u) => u.id === selectedUpcomingId) || upcomingTours[0],
    [upcomingTours, selectedUpcomingId]
  );

  useEffect(() => {
    if (user && prefilledUidRef.current !== user.uid) {
      prefilledUidRef.current = user.uid;
      setFullName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  useEffect(() => {
    if (bookingType === 'upcoming' && selectedUpcoming?.departureDate) {
      setTravelDate(selectedUpcoming.departureDate);
    } else if (bookingType === 'package') {
      if (selectedPackage?.availableDates?.[0]) {
        setTravelDate(selectedPackage.availableDates[0]);
      } else {
        setTravelDate('');
      }
    }
  }, [bookingType, selectedUpcoming, selectedPackage]);

  const activeTitle =
    bookingType === 'upcoming'
      ? selectedUpcoming?.tourName || 'Upcoming Group Tour'
      : selectedPackage?.title || 'Tour Package';
  const activeDestination =
    bookingType === 'upcoming'
      ? selectedUpcoming?.destinationName || 'India'
      : selectedPackage?.destinationName || 'India';
  const unitAdultPrice =
    bookingType === 'upcoming'
      ? selectedUpcoming?.pricePerPerson || 20000
      : selectedPackage?.pricePerPerson || 20000;
  const unitChildPrice =
    bookingType === 'upcoming'
      ? Math.round((selectedUpcoming?.pricePerPerson || 20000) * 0.75)
      : selectedPackage?.childPrice || Math.round((selectedPackage?.pricePerPerson || 20000) * 0.7);
  const unitAdvance =
    bookingType === 'upcoming'
      ? selectedUpcoming?.advanceAmount || 5000
      : selectedPackage?.advanceAmount || 5000;

  const totalTravellers = adults + children + infants;
  const packageTotal = adults * unitAdultPrice + children * unitChildPrice;
  const advanceAmount = (adults + children) * unitAdvance;
  const remainingBalance = Math.max(0, packageTotal - advanceAmount);

  const paymentDueDate = useMemo(() => {
    if (bookingType === 'upcoming' && selectedUpcoming?.remainingPaymentDeadline) {
      return selectedUpcoming.remainingPaymentDeadline;
    }
    if (!travelDate) return '15 days before departure';
    const d = new Date(travelDate);
    if (Number.isNaN(d.getTime())) return '15 days before departure';
    d.setDate(d.getDate() - 15);
    return d.toISOString().split('T')[0];
  }, [bookingType, selectedUpcoming, travelDate]);

  const handleReceiptSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setReceiptError('');
    if (!file) return;
    try {
      const resp = await fetch('/api/validate-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.valid) {
        setReceiptError(data.error || 'Unsupported file.');
        setReceiptFileName('');
        return;
      }
      setReceiptFileName(data.safeName);
    } catch {
      setReceiptFileName(file.name.slice(0, 120));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const mobileDigits = mobile.replace(/\D/g, '');
    if (!fullName.trim() || mobileDigits.length < 10 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !travelDate) {
      setErrorMsg('Please complete your name, valid 10+ digit mobile number, valid email address, and travel date.');
      return;
    }
    const rawAdults = Math.floor(Number(adultsInput) || 0);
    if (rawAdults < 1 || totalTravellers < 1) {
      setErrorMsg('At least 1 adult traveller is required.');
      return;
    }
    if (!consentAccepted) {
      setErrorMsg('Please accept the booking and cancellation terms before submitting.');
      return;
    }
    if (
      bookingType === 'upcoming' &&
      selectedUpcoming &&
      totalTravellers > selectedUpcoming.availableSeats
    ) {
      setErrorMsg(
        `Only ${selectedUpcoming.availableSeats} seats remain on this departure. Reduce travellers or submit a custom enquiry.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const refNum = generateReferenceId('SVT-BK');
      const docId = `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const bookingPayload = {
        referenceNumber: refNum,
        customerUid: user?.emailVerified ? user.uid : '',
        fullName: fullName.trim().slice(0, 140),
        mobile: mobile.trim().slice(0, 30),
        email: email.trim().toLowerCase().slice(0, 200),
        destinationName: activeDestination.slice(0, 120),
        packageId: bookingType === 'package' ? selectedPackage?.id || '' : selectedUpcoming?.packageId || '',
        packageTitle: activeTitle.slice(0, 180),
        upcomingTourId: bookingType === 'upcoming' ? selectedUpcoming?.id || '' : '',
        travelDate,
        adults: Number(adults),
        children: Number(children),
        infants: Number(infants),
        totalTravellers,
        pickupCity: pickupCity.trim().slice(0, 120) || 'Ahmedabad',
        specialRequirements: specialRequirements.trim().slice(0, 1500),
        preferredContact,
        packageTotal,
        advanceAmount,
        remainingBalance,
        paymentDueDate: String(paymentDueDate),
        paymentVerified: false,
        transactionRef: transactionRef.trim().slice(0, 120),
        paymentReceiptName: receiptFileName,
        status: 'Advance Pending',
        createdAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'bookings', docId), bookingPayload);

      // Dispatch email notification asynchronously
      fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'booking',
          recipientEmail: bookingPayload.email,
          subject: `Booking Request Received (${refNum}) – ${activeTitle}`,
          summaryLines: [
            `Reference: ${refNum}`,
            `Traveller: ${bookingPayload.fullName} (${bookingPayload.mobile})`,
            `Package: ${activeTitle}`,
            `Travel Date: ${travelDate}`,
            `Total Travellers: ${totalTravellers} (${adults} Adults, ${children} Children, ${infants} Infants)`,
            `Package Total: ${formatINR(packageTotal)}`,
            `Advance Due: ${formatINR(advanceAmount)} (Verification pending)`,
          ],
        }),
      }).catch(() => {});

      setConfirmedRef(refNum);
      setConfirmedSummary({
        title: activeTitle,
        total: packageTotal,
        advance: advanceAmount,
        balance: remainingBalance,
        travellers: totalTravellers,
      });
    } catch (err) {
      console.error('Booking submission error:', err);
      setErrorMsg('Could not submit booking. Please check seat availability and your form entries.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedRef && confirmedSummary) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
          <h1 className="font-editorial text-3xl font-bold text-[#0b1f3a] mb-2">
            Advance Booking Registered
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Reference Number:{' '}
            <span className="font-mono font-bold text-[#0b1f3a]">{confirmedRef}</span>
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-left text-sm space-y-2 mb-6">
            <div className="flex justify-between">
              <span className="text-slate-600">Selected Tour</span>
              <span className="font-semibold text-[#0b1f3a]">{confirmedSummary.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Total Travellers</span>
              <span className="font-semibold tabular-nums">{confirmedSummary.travellers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Package Total</span>
              <span className="font-semibold tabular-nums">{formatINR(confirmedSummary.total)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Advance Booking Amount</span>
              <span className="font-bold text-amber-700 tabular-nums">{formatINR(confirmedSummary.advance)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Remaining Balance</span>
              <span className="font-semibold tabular-nums">{formatINR(confirmedSummary.balance)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200">
              <span className="text-slate-600">Payment Status</span>
              <span className="font-semibold text-amber-700">Pending Verification</span>
            </div>
          </div>

          <p className="text-xs text-slate-500 mb-6">
            Bookings are marked confirmed once our team verifies advance receipt. For rapid verification, share your reference number on WhatsApp.
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={buildWhatsAppUrl(
                `Hello Shree Vinayak Tour and Travels, I submitted booking ${confirmedRef} for "${confirmedSummary.title}" (${confirmedSummary.travellers} travellers). Please assist with advance payment verification.`,
                settings.whatsappNumber
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-lg"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Share on WhatsApp</span>
            </a>
            <Link
              to="/"
              className="px-5 py-2.5 border border-slate-300 text-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-50"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">
          Transparent Seat &amp; Package Reservation
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0b1f3a]">
          Advance Booking
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          {/* Booking Mode Toggle */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">Booking Type</label>
            <div className="inline-flex p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setBookingType('package')}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors ${
                  bookingType === 'package' ? 'bg-white text-[#0b1f3a] shadow-sm' : 'text-slate-600'
                }`}
              >
                Tour Package
              </button>
              <button
                type="button"
                onClick={() => setBookingType('upcoming')}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors ${
                  bookingType === 'upcoming' ? 'bg-white text-[#0b1f3a] shadow-sm' : 'text-slate-600'
                }`}
              >
                Upcoming Group Departure
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="bk-tour" className="block text-xs font-semibold text-slate-700 mb-1.5">
                {bookingType === 'upcoming' ? 'Select Upcoming Group Departure' : 'Select Tour Package'}
              </label>
              {bookingType === 'upcoming' ? (
                <select
                  id="bk-tour"
                  value={selectedUpcomingId}
                  onChange={(e) => setSelectedUpcomingId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {upcomingTours.map((u) => (
                    <option key={u.id} value={u.id} disabled={u.availableSeats <= 0}>
                      {u.tourName} — {u.departureDate} ({u.availableSeats} seats left · {formatINR(u.pricePerPerson)})
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  id="bk-tour"
                  value={selectedPackageId}
                  onChange={(e) => setSelectedPackageId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.days}D/{p.nights}N · {formatINR(p.pricePerPerson)})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label htmlFor="bk-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name *
              </label>
              <input
                id="bk-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Primary traveller full name"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="bk-mobile" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mobile / WhatsApp Number *
              </label>
              <input
                id="bk-mobile"
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="bk-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address *
              </label>
              <input
                id="bk-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="bk-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Travel Date *
              </label>
              <input
                id="bk-date"
                type="date"
                required
                value={travelDate}
                readOnly={bookingType === 'upcoming'}
                onChange={(e) => setTravelDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
              />
            </div>

            <div>
              <label htmlFor="bk-pickup" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Pickup / Departure City *
              </label>
              <input
                id="bk-pickup"
                type="text"
                required
                value={pickupCity}
                onChange={(e) => setPickupCity(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="bk-contact" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Preferred Contact Method
              </label>
              <select
                id="bk-contact"
                value={preferredContact}
                onChange={(e) => setPreferredContact(e.target.value as 'WhatsApp' | 'Phone' | 'Email')}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="WhatsApp">WhatsApp</option>
                <option value="Phone">Phone Call</option>
                <option value="Email">Email</option>
              </select>
            </div>
          </div>

          {/* Traveller Counts */}
          <div className="grid grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label htmlFor="bk-adults" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Adults (12+ yrs)
              </label>
              <input
                id="bk-adults"
                type="number"
                min={1}
                max={40}
                value={adultsInput}
                onChange={(e) => setAdultsInput(e.target.value)}
                onBlur={() => setAdultsInput(String(Math.max(1, Math.min(40, Math.floor(Number(adultsInput) || 1)))))}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="bk-children" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Children (5–11 yrs)
              </label>
              <input
                id="bk-children"
                type="number"
                min={0}
                max={30}
                value={childrenInput}
                onChange={(e) => setChildrenInput(e.target.value)}
                onBlur={() => setChildrenInput(String(Math.max(0, Math.min(30, Math.floor(Number(childrenInput) || 0)))))}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="bk-infants" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Infants (0–4 yrs)
              </label>
              <input
                id="bk-infants"
                type="number"
                min={0}
                max={15}
                value={infantsInput}
                onChange={(e) => setInfantsInput(e.target.value)}
                onBlur={() => setInfantsInput(String(Math.max(0, Math.min(15, Math.floor(Number(infantsInput) || 0)))))}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
          </div>

          <div>
            <label htmlFor="bk-notes" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Special Requirements (Dietary, Jain Meals, Bedding, Wheelchair, Honeymoon)
            </label>
            <textarea
              id="bk-notes"
              rows={3}
              value={specialRequirements}
              onChange={(e) => setSpecialRequirements(e.target.value)}
              placeholder="Share any hotel, flight, or meal preferences..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          {/* Manual Payment Verification Section */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0b1f3a]">
              <ShieldCheck className="w-4 h-4 text-[#0284c7]" />
              <span>Advance Payment &amp; Receipt Verification</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {settings.paymentInstructions} UPI ID:{' '}
              <span className="font-mono font-semibold text-slate-900">{settings.upiId || 'vinayaktour@upi'}</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="bk-txref" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  UPI / Bank Transaction Reference (Optional now)
                </label>
                <input
                  id="bk-txref"
                  type="text"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  placeholder="UTR / Reference ID if paid"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                />
              </div>
              <div>
                <label htmlFor="bk-receipt" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Upload Payment Receipt (JPG/PNG/PDF, max 5MB)
                </label>
                <label className="flex items-center gap-2 px-3 py-2 border border-slate-300 rounded-lg bg-white text-xs text-slate-700 cursor-pointer hover:bg-slate-50">
                  <Upload className="w-4 h-4 text-[#0284c7]" />
                  <span className="truncate">{receiptFileName || 'Choose receipt file'}</span>
                  <input
                    id="bk-receipt"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    onChange={handleReceiptSelect}
                    className="hidden"
                  />
                </label>
                {receiptError && <p className="text-xs text-red-600 mt-1">{receiptError}</p>}
                {receiptFileName && (
                  <p className="text-xs text-emerald-700 mt-1 inline-flex items-center gap-1">
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>Validated: {receiptFileName}</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              className="mt-0.5 rounded border-slate-300"
            />
            <span>
              I agree to the{' '}
              <Link to="/terms-and-conditions" className="text-[#0284c7] underline">Terms &amp; Conditions</Link>,{' '}
              <Link to="/cancellation-policy" className="text-[#0284c7] underline">Cancellation Policy</Link>, and{' '}
              <Link to="/payment-policy" className="text-[#0284c7] underline">Payment Policy</Link>.
            </span>
          </label>

          {errorMsg && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-[#0b1f3a] hover:bg-[#132e54] text-white text-sm font-bold rounded-lg transition-colors disabled:opacity-60"
          >
            {submitting ? 'Submitting Booking...' : 'Submit Advance Booking Request'}
          </button>
        </form>

        {/* Live Booking Calculation Summary */}
        <aside className="bg-white border border-slate-200 rounded-xl p-6 lg:sticky lg:top-24 space-y-4">
          <h2 className="font-editorial text-xl font-bold text-[#0b1f3a]">Booking Summary</h2>
          <div className="text-sm text-slate-600 pb-3 border-b border-slate-100">
            <div className="font-semibold text-slate-900">{activeTitle}</div>
            <div>{activeDestination}</div>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Total Travellers</span>
              <span className="font-semibold tabular-nums">{totalTravellers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Package Total</span>
              <span className="font-bold text-[#0b1f3a] tabular-nums">{formatINR(packageTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Advance Amount Due</span>
              <span className="font-bold text-amber-700 tabular-nums">{formatINR(advanceAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Remaining Balance</span>
              <span className="font-semibold tabular-nums">{formatINR(remainingBalance)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-100 text-xs">
              <span className="text-slate-500">Balance Due Date</span>
              <span className="font-medium text-slate-800 tabular-nums">{paymentDueDate}</span>
            </div>
          </div>

          {bookingType === 'upcoming' && selectedUpcoming && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 tabular-nums">
              Available Seats on Departure: <strong>{selectedUpcoming.availableSeats}</strong> of {selectedUpcoming.totalSeats}
            </div>
          )}
        </aside>
      </div>

      {/* Signed-in Customer Bookings */}
      {user && myBookings.length > 0 && (
        <section className="mt-14 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-editorial text-xl font-bold text-[#0b1f3a] mb-4">Your Recent Bookings</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2 pr-4">Reference</th>
                  <th className="py-2 pr-4">Package</th>
                  <th className="py-2 pr-4">Travel Date</th>
                  <th className="py-2 pr-4">Travellers</th>
                  <th className="py-2 pr-4">Total</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold">{b.referenceNumber}</td>
                    <td className="py-3 pr-4">{b.packageTitle}</td>
                    <td className="py-3 pr-4 tabular-nums">{b.travelDate}</td>
                    <td className="py-3 pr-4 tabular-nums">{b.totalTravellers}</td>
                    <td className="py-3 pr-4 tabular-nums">{formatINR(b.packageTotal)}</td>
                    <td className="py-3 font-medium">{b.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
