import React, { useMemo, useState } from 'react';
import { Check, Download, Plus, Search, Star, Trash2, UserPlus, X } from 'lucide-react';
import { deleteDoc, doc, runTransaction, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { useTravel } from '../../context/TravelContext';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { downloadCsv, formatINR, generateReferenceId } from '../../lib/utils';
import type { Booking, BookingStatus, CustomerRecord, Enquiry, EnquiryStatus } from '../../types/travel';

const BOOKING_STATUSES: BookingStatus[] = [
  'New Booking',
  'Enquiry Received',
  'Awaiting Confirmation',
  'Advance Pending',
  'Advance Paid',
  'Confirmed',
  'Payment Pending',
  'Completed',
  'Cancelled',
];

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Contacted',
  'Interested',
  'Quotation Sent',
  'Follow-up Required',
  'Converted',
  'Not Interested',
  'Closed',
];

export const AdminBookingsPanel: React.FC = () => {
  const { bookings, logAdminAction } = useTravel();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (q) {
        const hay = `${b.referenceNumber} ${b.fullName} ${b.mobile} ${b.destinationName} ${b.packageTitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, search, statusFilter]);

  const handleVerifyPaymentAndConfirm = async (booking: Booking) => {
    setBusyId(booking.id);
    setFeedback('');
    try {
      await runTransaction(db, async (tx) => {
        if (booking.upcomingTourId && !booking.paymentVerified) {
          const tourRef = doc(db, 'upcomingTours', booking.upcomingTourId);
          const tourSnap = await tx.get(tourRef);
          if (tourSnap.exists()) {
            const data = tourSnap.data();
            const avail = Number(data.availableSeats || 0);
            if (avail < booking.totalTravellers) {
              throw new Error(`Only ${avail} seats remain on this departure.`);
            }
            const nextBooked = Number(data.bookedSeats || 0) + booking.totalTravellers;
            const nextAvail = Math.max(0, Number(data.totalSeats || 0) - nextBooked);
            const nextTourStatus =
              nextAvail === 0
                ? 'Sold Out'
                : nextAvail <= 4
                ? 'Almost Full'
                : nextAvail <= 8
                ? 'Filling Fast'
                : 'Booking Open';
            tx.update(tourRef, {
              bookedSeats: nextBooked,
              availableSeats: nextAvail,
              status: nextTourStatus,
              updatedAt: new Date().toISOString(),
            });
          }
        }
        tx.update(doc(db, 'bookings', booking.id), {
          paymentVerified: true,
          status: 'Confirmed',
          updatedAt: new Date().toISOString(),
        });
      });

      fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'booking_confirmed',
          recipientEmail: booking.email,
          subject: `Booking Confirmed (${booking.referenceNumber}) – ${booking.packageTitle}`,
          summaryLines: [
            `Dear ${booking.fullName}, your payment is verified and booking ${booking.referenceNumber} is Confirmed.`,
            `Departure: ${booking.travelDate}`,
            `Travellers: ${booking.totalTravellers}`,
            `Remaining Balance: ${formatINR(booking.remainingBalance)}`,
          ],
        }),
      }).catch(() => {});

      await logAdminAction('CONFIRM_BOOKING', 'Booking', `Verified payment & confirmed ${booking.referenceNumber}`, booking.id);
      setFeedback(`Booking ${booking.referenceNumber} verified and confirmed.`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to confirm booking.');
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusChange = async (booking: Booking, status: BookingStatus) => {
    try {
      await updateDoc(doc(db, 'bookings', booking.id), {
        status,
        updatedAt: new Date().toISOString(),
      });
      await logAdminAction('UPDATE_BOOKING_STATUS', 'Booking', `Changed ${booking.referenceNumber} status to ${status}`, booking.id);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bookings/${booking.id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a]">Manage Bookings</h2>
          <p className="text-xs text-slate-500">
            Verify advance receipts before marking bookings Confirmed. Seat counts deduct atomically on confirmation.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            downloadCsv(
              'vinayak-bookings.csv',
              filtered.map((b) => ({
                Reference: b.referenceNumber,
                Name: b.fullName,
                Mobile: b.mobile,
                Email: b.email,
                Package: b.packageTitle,
                TravelDate: b.travelDate,
                Travellers: b.totalTravellers,
                TotalINR: b.packageTotal,
                AdvanceINR: b.advanceAmount,
                Verified: b.paymentVerified ? 'Yes' : 'No',
                Status: b.status,
              }))
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 bg-white rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
          {feedback}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, customer, mobile, package..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
        >
          <option value="All">All Statuses</option>
          {BOOKING_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4">Reference</th>
              <th className="py-3 px-4">Traveller</th>
              <th className="py-3 px-4">Package / Date</th>
              <th className="py-3 px-4 text-right">Total / Advance</th>
              <th className="py-3 px-4">Payment</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-sm text-slate-500">
                  No bookings recorded yet.
                </td>
              </tr>
            ) : (
              filtered.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0b1f3a]">{b.referenceNumber}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">{b.fullName}</div>
                    <div className="text-xs text-slate-500 tabular-nums">{b.mobile} · {b.email}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-800">{b.packageTitle}</div>
                    <div className="text-xs text-slate-500 tabular-nums">{b.travelDate} · {b.totalTravellers} Pax</div>
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums">
                    <div className="font-semibold">{formatINR(b.packageTotal)}</div>
                    <div className="text-xs text-amber-700">Adv: {formatINR(b.advanceAmount)}</div>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    {b.paymentVerified ? (
                      <span className="text-emerald-700 font-semibold">Verified</span>
                    ) : (
                      <span className="text-amber-700 font-semibold">
                        Unverified {b.transactionRef ? `(${b.transactionRef})` : ''}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={b.status}
                      onChange={(e) => handleStatusChange(b, e.target.value as BookingStatus)}
                      className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                    >
                      {BOOKING_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {!b.paymentVerified && (
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() => handleVerifyPaymentAndConfirm(b)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded"
                        >
                          Verify &amp; Confirm
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await deleteDoc(doc(db, 'bookings', b.id));
                            await logAdminAction('DELETE_BOOKING', 'Booking', `Deleted ${b.referenceNumber}`, b.id);
                          } catch (err) {
                            handleFirestoreError(err, OperationType.DELETE, `bookings/${b.id}`);
                          }
                        }}
                        className="p-1 text-red-600 hover:text-red-700"
                        title="Delete booking"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminEnquiriesPanel: React.FC = () => {
  const { enquiries, logAdminAction } = useTravel();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [editing, setEditing] = useState<Enquiry | null>(null);
  const [feedback, setFeedback] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (statusFilter !== 'All' && e.status !== statusFilter) return false;
      if (q) {
        const hay = `${e.enquiryId} ${e.customerName} ${e.mobile} ${e.destination} ${e.email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enquiries, search, statusFilter]);

  const handleSaveCrm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await updateDoc(doc(db, 'enquiries', editing.id), {
        status: editing.status,
        assignedStaff: editing.assignedStaff || '',
        followUpDate: editing.followUpDate || '',
        internalNotes: editing.internalNotes || '',
        updatedAt: new Date().toISOString(),
      });
      await logAdminAction('UPDATE_ENQUIRY', 'Enquiry', `Updated CRM lead ${editing.enquiryId} (${editing.status})`, editing.id);
      setEditing(null);
      setFeedback(`Updated enquiry ${editing.enquiryId}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${editing.id}`);
    }
  };

  const handleConvertToBooking = async (enq: Enquiry) => {
    const refNum = generateReferenceId('SVT-BK');
    const bkId = `bk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const totalPax = Number(enq.adults || 1) + Number(enq.children || 0) + Number(enq.infants || 0);
    const total = Number(enq.totalBudget || 30000);
    const adv = Math.round(total * 0.25);

    try {
      await setDoc(doc(db, 'bookings', bkId), {
        referenceNumber: refNum,
        customerUid: enq.customerUid || '',
        fullName: enq.customerName,
        mobile: enq.mobile,
        email: enq.email,
        destinationName: enq.destination,
        packageTitle: `Custom ${enq.destination} Itinerary (${enq.budgetTier})`,
        travelDate: enq.startDate,
        adults: Number(enq.adults || 1),
        children: Number(enq.children || 0),
        infants: Number(enq.infants || 0),
        totalTravellers: totalPax,
        pickupCity: enq.startingCity || 'Ahmedabad',
        specialRequirements: enq.specialRequests || '',
        preferredContact: 'WhatsApp',
        packageTotal: total,
        advanceAmount: adv,
        remainingBalance: Math.max(0, total - adv),
        paymentVerified: false,
        status: 'Awaiting Confirmation',
        createdAt: serverTimestamp(),
      });

      await updateDoc(doc(db, 'enquiries', enq.id), {
        status: 'Converted',
        convertedBookingId: bkId,
        updatedAt: new Date().toISOString(),
      });

      await logAdminAction('CONVERT_ENQUIRY', 'Enquiry', `Converted ${enq.enquiryId} to booking ${refNum}`, enq.id);
      setFeedback(`Converted enquiry ${enq.enquiryId} to booking ${refNum}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'bookings');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a]">Enquiry &amp; CRM Pipeline</h2>
          <p className="text-xs text-slate-500">Assign staff, schedule follow-ups, export leads, or convert directly into a booking.</p>
        </div>
        <button
          type="button"
          onClick={() =>
            downloadCsv(
              'vinayak-enquiries.csv',
              filtered.map((e) => ({
                EnquiryID: e.enquiryId,
                Name: e.customerName,
                Mobile: e.mobile,
                Email: e.email,
                Destination: e.destination,
                TravelDate: e.startDate,
                Adults: e.adults,
                BudgetTier: e.budgetTier,
                EstimatedBudget: e.totalBudget || '',
                AssignedStaff: e.assignedStaff || '',
                FollowUpDate: e.followUpDate || '',
                Status: e.status,
              }))
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 bg-white rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">{feedback}</div>
      )}

      {editing && (
        <form onSubmit={handleSaveCrm} className="bg-white border border-slate-300 rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-200 pb-2">
            <span className="font-bold text-sm text-[#0b1f3a]">Update Lead: {editing.enquiryId} ({editing.customerName})</span>
            <button type="button" onClick={() => setEditing(null)} className="text-xs text-slate-500">Close</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <select
              value={editing.status}
              onChange={(e) => setEditing({ ...editing, status: e.target.value as EnquiryStatus })}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <input
              type="text"
              placeholder="Assigned Staff Name"
              value={editing.assignedStaff || ''}
              onChange={(e) => setEditing({ ...editing, assignedStaff: e.target.value })}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="date"
              value={editing.followUpDate || ''}
              onChange={(e) => setEditing({ ...editing, followUpDate: e.target.value })}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Internal follow-up notes..."
            value={editing.internalNotes || ''}
            onChange={(e) => setEditing({ ...editing, internalNotes: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <div className="flex justify-end gap-2">
            <button type="submit" className="px-4 py-2 bg-[#0b1f3a] text-white text-xs font-semibold rounded-lg">Save CRM Update</button>
          </div>
        </form>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search enquiry ID, customer, destination..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
        >
          <option value="All">All Lead Statuses</option>
          {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4">Enquiry ID</th>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">Destination / Date</th>
              <th className="py-3 px-4">Budget</th>
              <th className="py-3 px-4">Staff / Follow-Up</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-sm text-slate-500">No enquiries recorded yet.</td>
              </tr>
            ) : (
              filtered.map((enq) => (
                <tr key={enq.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0b1f3a]">{enq.enquiryId}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">{enq.customerName}</div>
                    <div className="text-xs text-slate-500 tabular-nums">{enq.mobile}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium">{enq.destination} ({enq.travelScope})</div>
                    <div className="text-xs text-slate-500 tabular-nums">{enq.startDate} · {enq.adults}A</div>
                  </td>
                  <td className="py-3 px-4 text-xs tabular-nums">
                    <div>{enq.budgetTier}</div>
                    {enq.totalBudget ? <div className="text-slate-500">{formatINR(enq.totalBudget)}</div> : null}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">
                    <div>{enq.assignedStaff || 'Unassigned'}</div>
                    {enq.followUpDate && <div className="tabular-nums text-amber-700">{enq.followUpDate}</div>}
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold">{enq.status}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button type="button" onClick={() => setEditing(enq)} className="px-2.5 py-1 border border-slate-300 rounded text-xs font-semibold hover:bg-slate-100">
                        Follow Up
                      </button>
                      {enq.status !== 'Converted' && (
                        <button type="button" onClick={() => handleConvertToBooking(enq)} className="px-2.5 py-1 bg-[#0b1f3a] text-white rounded text-xs font-semibold">
                          Convert
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminCustomersPanel: React.FC = () => {
  const { customers, logAdminAction } = useTravel();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!name.trim() || !mobile.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return;
    const id = `cust-${Date.now()}`;
    try {
      await setDoc(doc(db, 'customers', id), {
        name: name.trim().slice(0, 140),
        mobile: mobile.trim().slice(0, 30),
        email: cleanEmail.slice(0, 200),
        city: city.trim().slice(0, 120),
        totalBookings: 0,
        createdAt: serverTimestamp(),
      } satisfies Omit<CustomerRecord, 'id'>);
      await logAdminAction('CREATE_CUSTOMER', 'Customer', `Added customer ${name.trim()}`, id);
      setAdding(false);
      setName('');
      setMobile('');
      setEmail('');
      setCity('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'customers');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a]">Manage Customers</h2>
        <button type="button" onClick={() => setAdding((v) => !v)} className="inline-flex items-center gap-2 px-4 py-2 bg-[#0b1f3a] text-white text-xs font-semibold rounded-lg">
          <UserPlus className="w-4 h-4" />
          <span>Add Customer</span>
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="bg-white border border-slate-300 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input type="text" required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          <input type="tel" required placeholder="Mobile" value={mobile} onChange={(e) => setMobile(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          <div className="flex gap-2">
            <input type="text" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <button type="submit" className="px-4 py-2 bg-[#0b1f3a] text-white text-xs font-semibold rounded-lg">Save</button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4">Customer Name</th>
              <th className="py-3 px-4">Mobile</th>
              <th className="py-3 px-4">Email</th>
              <th className="py-3 px-4">City</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {customers.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-slate-500">No saved customer records yet.</td></tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 px-4 font-semibold text-[#0b1f3a]">{c.name}</td>
                  <td className="py-3 px-4 tabular-nums">{c.mobile}</td>
                  <td className="py-3 px-4">{c.email}</td>
                  <td className="py-3 px-4">{c.city || '—'}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await deleteDoc(doc(db, 'customers', c.id));
                          await logAdminAction('DELETE_CUSTOMER', 'Customer', `Deleted customer ${c.name}`, c.id);
                        } catch (err) {
                          handleFirestoreError(err, OperationType.DELETE, `customers/${c.id}`);
                        }
                      }}
                      className="text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminReviewsPanel: React.FC = () => {
  const { allReviews, logAdminAction } = useTravel();

  const updateReviewFlags = async (id: string, approved: boolean, featured: boolean) => {
    try {
      await updateDoc(doc(db, 'reviews', id), { approved, featured });
      await logAdminAction('MODERATE_REVIEW', 'Review', `Updated review ${id} approved=${approved}`, id);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reviews/${id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a]">Moderate Customer Reviews</h2>
        <p className="text-xs text-slate-500">Only approved reviews appear publicly on the website.</p>
      </div>

      {allReviews.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
          No customer reviews submitted yet.
        </div>
      ) : (
        <div className="space-y-3">
          {allReviews.map((rev) => (
            <div key={rev.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                  <span className="font-semibold text-slate-900">{rev.customerName}</span>
                  <span>·</span>
                  <span>{rev.packageTitle}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                    {rev.rating} <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  </span>
                </div>
                <div className="font-bold text-[#0b1f3a]">{rev.title}</div>
                <p className="text-sm text-slate-600 mt-1">{rev.description}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => updateReviewFlags(rev.id, true, rev.featured)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg ${
                    rev.approved ? 'bg-emerald-600 text-white' : 'border border-slate-300 text-slate-700'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{rev.approved ? 'Approved' : 'Approve'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateReviewFlags(rev.id, false, false)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-300 text-xs font-semibold rounded-lg text-slate-700"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Hide</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await deleteDoc(doc(db, 'reviews', rev.id));
                      await logAdminAction('DELETE_REVIEW', 'Review', `Deleted review ${rev.id}`, rev.id);
                    } catch (err) {
                      handleFirestoreError(err, OperationType.DELETE, `reviews/${rev.id}`);
                    }
                  }}
                  className="p-1.5 text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
