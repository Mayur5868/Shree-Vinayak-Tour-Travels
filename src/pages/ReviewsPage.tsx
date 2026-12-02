import React, { useEffect, useState } from 'react';
import { CheckCircle2, Star } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useTravel } from '../context/TravelContext';
import { db } from '../lib/firebase';
import { setPageSeo } from '../lib/utils';

export const ReviewsPage: React.FC = () => {
  const { reviews, packages } = useTravel();

  const [customerName, setCustomerName] = useState('');
  const [packageTitle, setPackageTitle] = useState(packages[0]?.title || '');
  const [destinationName, setDestinationName] = useState(packages[0]?.destinationName || '');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setPageSeo(
      'Customer Reviews & Ratings | Shree Vinayak Tour and Travels',
      'Read verified guest reviews and share your travel experience with Shree Vinayak Tour and Travels.'
    );
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!customerName.trim() || !title.trim() || !description.trim()) {
      setErrorMsg('Please fill in your name, review title, and experience details.');
      return;
    }
    setSubmitting(true);
    try {
      const reviewId = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await setDoc(doc(db, 'reviews', reviewId), {
        customerName: customerName.trim().slice(0, 120),
        packageTitle: (packageTitle.trim() || 'Custom Holiday').slice(0, 180),
        destinationName: (destinationName.trim() || 'India').slice(0, 120),
        rating: Math.max(1, Math.min(5, Number(rating) || 5)),
        title: title.trim().slice(0, 180),
        description: description.trim().slice(0, 2000),
        approved: false,
        featured: false,
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
      setCustomerName('');
      setTitle('');
      setDescription('');
    } catch (err) {
      console.error('Review submission error:', err);
      setErrorMsg('Unable to submit review right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <p className="text-xs font-semibold text-[#0284c7] tracking-wide mb-1">
          Authentic Traveller Feedback
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0b1f3a]">
          Customer Reviews &amp; Ratings
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Every review published here is submitted by a real traveller and reviewed by our team before going live.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Approved Reviews List */}
        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
              <h2 className="text-lg font-bold text-[#0b1f3a] mb-2">No Approved Reviews Yet</h2>
              <p className="text-sm text-slate-600">
                Travelled with Shree Vinayak Tour and Travels recently? Share your honest feedback using the form.
              </p>
            </div>
          ) : (
            reviews.map((rev) => (
              <article key={rev.id} className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-4 h-4 ${
                          idx < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-slate-500">{rev.destinationName}</span>
                </div>
                <h2 className="text-lg font-bold text-[#0b1f3a] mb-1.5">{rev.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">{rev.description}</p>
                <div className="text-xs text-slate-500 border-t border-slate-100 pt-3">
                  <strong className="text-slate-800">{rev.customerName}</strong>
                  <span aria-hidden="true"> · </span>
                  <span>{rev.packageTitle}</span>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Review Submission Form */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-editorial text-xl font-bold text-[#0b1f3a] mb-4">
            Submit Your Review
          </h2>

          {submitted ? (
            <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
              <h3 className="text-base font-bold text-emerald-900 mb-1">Review Received</h3>
              <p className="text-xs text-emerald-800 mb-4">
                Thank you for sharing your journey. Your review will appear publicly once approved by our team.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-4 py-2 bg-emerald-700 text-white text-xs font-semibold rounded-lg"
              >
                Submit Another Review
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="rev-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Name *
                </label>
                <input
                  id="rev-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rev-pkg" className="block text-xs font-semibold text-slate-700 mb-1">
                    Package Booked
                  </label>
                  <input
                    id="rev-pkg"
                    type="text"
                    value={packageTitle}
                    onChange={(e) => setPackageTitle(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="rev-dest" className="block text-xs font-semibold text-slate-700 mb-1">
                    Destination
                  </label>
                  <input
                    id="rev-dest"
                    type="text"
                    value={destinationName}
                    onChange={(e) => setDestinationName(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Rating</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="rev-title" className="block text-xs font-semibold text-slate-700 mb-1">
                  Review Title *
                </label>
                <input
                  id="rev-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Memorable family trip to Kashmir"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label htmlFor="rev-desc" className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Experience *
                </label>
                <textarea
                  id="rev-desc"
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Share feedback on hotels, driver, itinerary, and support..."
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-[#0b1f3a] hover:bg-[#132e54] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Review for Approval'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
