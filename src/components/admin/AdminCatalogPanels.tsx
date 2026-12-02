import React, { useState } from 'react';
import { Copy, Edit3, Plus, Trash2 } from 'lucide-react';
import { deleteDoc, doc, setDoc } from 'firebase/firestore';
import { useTravel } from '../../context/TravelContext';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { formatDateReadable, formatINR, slugify } from '../../lib/utils';
import {
  IMG_BALI,
  IMG_DUBAI,
  IMG_HERO_KASHMIR,
  IMG_KERALA,
  IMG_LADAKH,
  IMG_RAJASTHAN,
} from '../../data/seedCatalog';
import type { Destination, ItineraryDay, TourPackage, UpcomingTour, UpcomingTourStatus } from '../../types/travel';

const IMAGE_PRESETS = [
  { label: 'Kashmir Dal Lake', url: IMG_HERO_KASHMIR },
  { label: 'Rajasthan Udaipur Palace', url: IMG_RAJASTHAN },
  { label: 'Kerala Backwaters', url: IMG_KERALA },
  { label: 'Ladakh Pangong Lake', url: IMG_LADAKH },
  { label: 'Dubai Marina Skyline', url: IMG_DUBAI },
  { label: 'Bali Temple & Terraces', url: IMG_BALI },
];

export const AdminPackagesPanel: React.FC<{
  filterMode: 'Domestic' | 'International' | 'Group';
}> = ({ filterMode }) => {
  const { allPackages, logAdminAction } = useTravel();
  const [editing, setEditing] = useState<TourPackage | null>(null);
  const [saving, setSaving] = useState(false);

  const visible = allPackages.filter((p) => {
    if (filterMode === 'Group') return Boolean(p.groupTour);
    return p.category === filterMode;
  });

  const startNew = () => {
    const defaultCat = filterMode === 'International' ? 'International' : 'Domestic';
    setEditing({
      id: `pkg-${Date.now()}`,
      slug: '',
      title: '',
      category: defaultCat,
      destinationName: defaultCat === 'International' ? 'Dubai' : 'Kashmir',
      featuredImage: defaultCat === 'International' ? IMG_DUBAI : IMG_HERO_KASHMIR,
      description: '',
      days: 5,
      nights: 4,
      pricePerPerson: 25000,
      childPrice: 17500,
      advanceAmount: 5000,
      minTravellers: 2,
      maxTravellers: 20,
      hotelCategory: '4-Star Deluxe Hotels',
      mealInfo: 'Daily Breakfast & Dinner',
      transportDetails: 'Private AC Transfers',
      sightseeingInfo: 'Guided Major Attractions',
      itinerary: [{ day: 1, title: 'Arrival & Check-In', description: 'Welcome transfer and hotel check-in.', meals: 'Dinner', stay: 'Hotel' }],
      inclusions: ['Accommodation on twin sharing', 'Daily breakfast', 'Private transfers'],
      exclusions: ['Airfare unless specified', 'Personal expenses', '5% GST'],
      availableDates: [],
      featured: false,
      groupTour: filterMode === 'Group',
      published: true,
      status: 'Published',
      visaLastVerified: defaultCat === 'International' ? new Date().toISOString().split('T')[0] : '',
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const cleanId = editing.id.replace(/[^a-zA-Z0-9_-]/g, '-');
      const { id: _id, isDemo: _demo, ...raw } = editing;
      const payload = {
        ...raw,
        slug: slugify(editing.slug || editing.title || cleanId),
        days: Math.max(1, Math.min(60, Math.floor(Number(editing.days) || 1))),
        nights: Math.max(0, Math.min(60, Math.floor(Number(editing.nights) || 0))),
        pricePerPerson: Math.max(0, Number(editing.pricePerPerson) || 0),
        advanceAmount: Math.max(0, Number(editing.advanceAmount) || 0),
        published: editing.status === 'Published',
        updatedAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'packages', cleanId), payload);
      await logAdminAction('UPSERT_PACKAGE', 'TourPackage', `Saved package "${payload.title}"`, cleanId);
      setEditing(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'packages');
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (pkg: TourPackage) => {
    const newId = `pkg-${Date.now()}`;
    const { id: _id, isDemo: _demo, ...rest } = pkg;
    try {
      await setDoc(doc(db, 'packages', newId), {
        ...rest,
        title: `${pkg.title} (Copy)`,
        slug: slugify(`${pkg.slug}-copy-${Date.now().toString().slice(-4)}`),
        status: 'Draft',
        published: false,
      });
      await logAdminAction('DUPLICATE_PACKAGE', 'TourPackage', `Duplicated "${pkg.title}"`, newId);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'packages');
    }
  };

  const handleTogglePublish = async (pkg: TourPackage) => {
    const { id, isDemo: _demo, ...rest } = pkg;
    const nextStatus = pkg.status === 'Published' ? 'Draft' : 'Published';
    try {
      await setDoc(doc(db, 'packages', id), {
        ...rest,
        status: nextStatus,
        published: nextStatus === 'Published',
      });
      await logAdminAction('TOGGLE_PACKAGE_STATUS', 'TourPackage', `Set "${pkg.title}" to ${nextStatus}`, id);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `packages/${id}`);
    }
  };

  const handleDelete = async (pkg: TourPackage) => {
    try {
      await deleteDoc(doc(db, 'packages', pkg.id));
      await logAdminAction('DELETE_PACKAGE', 'TourPackage', `Deleted "${pkg.title}"`, pkg.id);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `packages/${pkg.id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a]">
            Manage {filterMode} Packages
          </h2>
          <p className="text-xs text-slate-500">
            Changes sync immediately to the public website.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#0b1f3a] hover:bg-[#132e54] text-white text-xs font-semibold rounded-lg"
        >
          <Plus className="w-4 h-4" />
          <span>Add Package</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-slate-300 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-base font-bold text-[#0b1f3a]">Package Editor</h3>
            <button type="button" onClick={() => setEditing(null)} className="text-xs text-slate-500 hover:text-slate-800">
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Package Title *</label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Destination *</label>
              <input
                type="text"
                required
                value={editing.destinationName}
                onChange={(e) => setEditing({ ...editing, destinationName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value as 'Domestic' | 'International' })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="Domestic">Domestic</option>
                <option value="International">International</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Days / Nights</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  value={editing.days}
                  onChange={(e) => setEditing({ ...editing, days: Number(e.target.value) })}
                  className="w-1/2 px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                  placeholder="Days"
                />
                <input
                  type="number"
                  min={0}
                  value={editing.nights}
                  onChange={(e) => setEditing({ ...editing, nights: Number(e.target.value) })}
                  className="w-1/2 px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                  placeholder="Nights"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Price / Person (INR) *</label>
              <input
                type="number"
                min={0}
                required
                value={editing.pricePerPerson}
                onChange={(e) => setEditing({ ...editing, pricePerPerson: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Advance Amount (INR) *</label>
              <input
                type="number"
                min={0}
                required
                value={editing.advanceAmount}
                onChange={(e) => setEditing({ ...editing, advanceAmount: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={editing.status}
                onChange={(e) => setEditing({ ...editing, status: e.target.value as 'Published' | 'Draft' | 'Archived' })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Featured Image Preset</label>
              <select
                value={editing.featuredImage}
                onChange={(e) => setEditing({ ...editing, featuredImage: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {IMAGE_PRESETS.map((img) => (
                  <option key={img.url} value={img.url}>{img.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hotel Category</label>
              <input
                type="text"
                value={editing.hotelCategory || ''}
                onChange={(e) => setEditing({ ...editing, hotelCategory: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Meals &amp; Transport</label>
              <input
                type="text"
                value={editing.mealInfo || ''}
                onChange={(e) => setEditing({ ...editing, mealInfo: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={editing.description || ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          {editing.category === 'International' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Visa Information (Never guarantee approval)</label>
                <textarea
                  rows={2}
                  value={editing.visaInfo || ''}
                  onChange={(e) => setEditing({ ...editing, visaInfo: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Visa Last Verified Date</label>
                <input
                  type="date"
                  value={editing.visaLastVerified || ''}
                  onChange={(e) => setEditing({ ...editing, visaLastVerified: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                />
              </div>
            </div>
          )}

          {/* Day-wise Itinerary Editor */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Day-Wise Itinerary</label>
              <button
                type="button"
                onClick={() => {
                  const list = editing.itinerary || [];
                  setEditing({
                    ...editing,
                    itinerary: [
                      ...list,
                      { day: list.length + 1, title: `Day ${list.length + 1}`, description: '', meals: 'Breakfast', stay: 'Hotel' },
                    ],
                  });
                }}
                className="text-xs font-semibold text-[#0284c7] hover:underline"
              >
                + Add Day
              </button>
            </div>
            {(editing.itinerary || []).map((dayItem: ItineraryDay, idx: number) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div className="sm:col-span-1 text-xs font-mono font-semibold text-slate-600 pt-2">
                  D{dayItem.day}
                </div>
                <input
                  type="text"
                  value={dayItem.title}
                  onChange={(e) => {
                    const next = [...(editing.itinerary || [])];
                    next[idx] = { ...dayItem, title: e.target.value };
                    setEditing({ ...editing, itinerary: next });
                  }}
                  placeholder="Day title"
                  className="sm:col-span-4 px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                />
                <input
                  type="text"
                  value={dayItem.description}
                  onChange={(e) => {
                    const next = [...(editing.itinerary || [])];
                    next[idx] = { ...dayItem, description: e.target.value };
                    setEditing({ ...editing, itinerary: next });
                  }}
                  placeholder="Activities & sightseeing"
                  className="sm:col-span-6 px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = (editing.itinerary || []).filter((_, i) => i !== idx).map((d, i) => ({ ...d, day: i + 1 }));
                    setEditing({ ...editing, itinerary: next });
                  }}
                  className="sm:col-span-1 text-xs text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {/* SEO Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">SEO Title</label>
              <input
                type="text"
                value={editing.seoTitle || ''}
                onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">SEO Meta Description</label>
              <input
                type="text"
                value={editing.seoDescription || ''}
                onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(editing.featured)}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
              />
              <span>Featured on Homepage</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(editing.groupTour)}
                onChange={(e) => setEditing({ ...editing, groupTour: e.target.checked })}
              />
              <span>Group Tour Eligible</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-[#0b1f3a] text-white rounded-lg text-xs font-semibold disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Package'}
            </button>
          </div>
        </form>
      )}

      {/* Packages Data Grid */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4">Package</th>
              <th className="py-3 px-4">Destination</th>
              <th className="py-3 px-4">Duration</th>
              <th className="py-3 px-4 text-right">Price</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.map((pkg) => (
              <tr key={pkg.id} className="hover:bg-slate-50">
                <td className="py-3 px-4 font-semibold text-[#0b1f3a]">{pkg.title}</td>
                <td className="py-3 px-4 text-slate-600">{pkg.destinationName}</td>
                <td className="py-3 px-4 tabular-nums text-slate-600">{pkg.days}D / {pkg.nights}N</td>
                <td className="py-3 px-4 text-right font-semibold tabular-nums">{formatINR(pkg.pricePerPerson)}</td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(pkg)}
                    className={`text-xs font-semibold px-2 py-0.5 rounded ${
                      pkg.status === 'Published' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {pkg.status}
                  </button>
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button type="button" onClick={() => setEditing(pkg)} title="Edit" className="p-1.5 text-slate-600 hover:text-[#0b1f3a]">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => handleDuplicate(pkg)} title="Duplicate" className="p-1.5 text-slate-600 hover:text-[#0284c7]">
                      <Copy className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => handleDelete(pkg)} title="Delete" className="p-1.5 text-red-600 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminDestinationsPanel: React.FC = () => {
  const { allDestinations, logAdminAction } = useTravel();
  const [editing, setEditing] = useState<Destination | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const id = editing.id.replace(/[^a-zA-Z0-9_-]/g, '-');
    const { id: _id, ...data } = editing;
    try {
      await setDoc(doc(db, 'destinations', id), {
        ...data,
        slug: slugify(data.slug || data.name || id),
        startingPrice: Math.max(0, Number(data.startingPrice) || 0),
        updatedAt: new Date().toISOString(),
      });
      await logAdminAction('UPSERT_DESTINATION', 'Destination', `Saved destination "${data.name}"`, id);
      setEditing(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'destinations');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a]">Manage Destinations</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: `dest-${Date.now()}`,
              slug: '',
              name: '',
              category: 'Domestic',
              region: 'India',
              tagline: '',
              description: '',
              imageUrl: IMG_RAJASTHAN,
              startingPrice: 15000,
              published: true,
              featured: false,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#0b1f3a] text-white text-xs font-semibold rounded-lg"
        >
          <Plus className="w-4 h-4" />
          <span>Add Destination</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-slate-300 rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input type="text" required placeholder="Destination Name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value as 'Domestic' | 'International' })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
              <option value="Domestic">Domestic</option>
              <option value="International">International</option>
            </select>
            <input type="number" min={0} placeholder="Starting Price" value={editing.startingPrice} onChange={(e) => setEditing({ ...editing, startingPrice: Number(e.target.value) })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input type="text" placeholder="Region (e.g., North India)" value={editing.region} onChange={(e) => setEditing({ ...editing, region: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <select value={editing.imageUrl} onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
              {IMAGE_PRESETS.map((img) => (
                <option key={img.url} value={img.url}>{img.label}</option>
              ))}
            </select>
          </div>
          <textarea rows={3} placeholder="Description" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input type="text" placeholder="Visa Info (International)" value={editing.visaInfo || ''} onChange={(e) => setEditing({ ...editing, visaInfo: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <input type="date" value={editing.visaLastVerified || ''} onChange={(e) => setEditing({ ...editing, visaLastVerified: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-[#0b1f3a] text-white rounded-lg text-xs font-semibold">Save Destination</button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4">Destination</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Region</th>
              <th className="py-3 px-4 text-right">Starting Price</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {allDestinations.map((d) => (
              <tr key={d.id}>
                <td className="py-3 px-4 font-semibold text-[#0b1f3a]">{d.name}</td>
                <td className="py-3 px-4 text-slate-600">{d.category}</td>
                <td className="py-3 px-4 text-slate-600">{d.region}</td>
                <td className="py-3 px-4 text-right tabular-nums">{formatINR(d.startingPrice)}</td>
                <td className="py-3 px-4 text-right">
                  <button type="button" onClick={() => setEditing(d)} className="p-1.5 text-slate-600 hover:text-[#0b1f3a]">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await deleteDoc(doc(db, 'destinations', d.id));
                        await logAdminAction('DELETE_DESTINATION', 'Destination', `Deleted destination "${d.name}"`, d.id);
                      } catch (err) {
                        handleFirestoreError(err, OperationType.DELETE, `destinations/${d.id}`);
                      }
                    }}
                    className="p-1.5 text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminUpcomingToursPanel: React.FC = () => {
  const { allUpcomingTours, logAdminAction } = useTravel();
  const [editing, setEditing] = useState<UpcomingTour | null>(null);
  const [formError, setFormError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setFormError('');
    if (editing.returnDate < editing.departureDate) {
      setFormError('Return date cannot be earlier than departure date.');
      return;
    }
    const id = editing.id.replace(/[^a-zA-Z0-9_-]/g, '-');
    const totalSeats = Math.max(1, Math.floor(Number(editing.totalSeats) || 1));
    const bookedSeats = Math.max(0, Math.min(Math.floor(Number(editing.bookedSeats) || 0), totalSeats));
    const availableSeats = totalSeats - bookedSeats;
    const status: UpcomingTourStatus =
      availableSeats === 0 && editing.status !== 'Cancelled' && editing.status !== 'Completed'
        ? 'Sold Out'
        : editing.status;

    const { id: _id, isDemo: _demo, ...rest } = editing;
    try {
      await setDoc(doc(db, 'upcomingTours', id), {
        ...rest,
        slug: slugify(rest.slug || rest.tourName || id),
        totalSeats,
        bookedSeats,
        availableSeats,
        pricePerPerson: Math.max(0, Number(rest.pricePerPerson) || 0),
        advanceAmount: Math.max(0, Number(rest.advanceAmount) || 0),
        totalDays: Math.max(1, Math.floor(Number(rest.totalDays) || 1)),
        status,
        updatedAt: new Date().toISOString(),
      });
      await logAdminAction('UPSERT_UPCOMING_TOUR', 'UpcomingTour', `Saved departure "${rest.tourName}"`, id);
      setEditing(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'upcomingTours');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a]">Manage Upcoming Tours</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: `up-${Date.now()}`,
              slug: '',
              tourName: '',
              destinationName: 'Kashmir',
              category: 'Domestic',
              departureDate: '2027-03-10',
              returnDate: '2027-03-15',
              totalDays: 6,
              pricePerPerson: 22500,
              totalSeats: 24,
              bookedSeats: 0,
              availableSeats: 24,
              status: 'Booking Open',
              featuredImage: IMG_HERO_KASHMIR,
              pickupLocation: 'Ahmedabad',
              advanceAmount: 5000,
              published: true,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#0b1f3a] text-white text-xs font-semibold rounded-lg"
        >
          <Plus className="w-4 h-4" />
          <span>Add Upcoming Departure</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-slate-300 rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input type="text" required placeholder="Tour Name" value={editing.tourName} onChange={(e) => setEditing({ ...editing, tourName: e.target.value })} className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <input type="text" required placeholder="Destination" value={editing.destinationName} onChange={(e) => setEditing({ ...editing, destinationName: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <input type="date" required value={editing.departureDate} onChange={(e) => setEditing({ ...editing, departureDate: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <input type="date" required value={editing.returnDate} onChange={(e) => setEditing({ ...editing, returnDate: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <select
              value={editing.status}
              onChange={(e) => setEditing({ ...editing, status: e.target.value as UpcomingTourStatus })}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {['Upcoming', 'Booking Open', 'Filling Fast', 'Almost Full', 'Sold Out', 'Completed', 'Cancelled'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <input type="number" min={1} placeholder="Total Seats" value={editing.totalSeats} onChange={(e) => setEditing({ ...editing, totalSeats: Number(e.target.value) })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums" />
            <input type="number" min={0} max={editing.totalSeats} placeholder="Booked Seats" value={editing.bookedSeats} onChange={(e) => setEditing({ ...editing, bookedSeats: Number(e.target.value) })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums" />
            <input type="number" min={0} placeholder="Price Per Person" value={editing.pricePerPerson} onChange={(e) => setEditing({ ...editing, pricePerPerson: Number(e.target.value) })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums" />
          </div>
          {formError && <p className="text-xs text-red-600">{formError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-[#0b1f3a] text-white rounded-lg text-xs font-semibold">Save Departure</button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4">Tour</th>
              <th className="py-3 px-4">Departure</th>
              <th className="py-3 px-4 text-right">Seats Left</th>
              <th className="py-3 px-4 text-right">Price</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {allUpcomingTours.map((t) => (
              <tr key={t.id}>
                <td className="py-3 px-4 font-semibold text-[#0b1f3a]">{t.tourName}</td>
                <td className="py-3 px-4 tabular-nums text-slate-600">{formatDateReadable(t.departureDate)}</td>
                <td className="py-3 px-4 text-right tabular-nums font-semibold">{t.availableSeats} / {t.totalSeats}</td>
                <td className="py-3 px-4 text-right tabular-nums">{formatINR(t.pricePerPerson)}</td>
                <td className="py-3 px-4 text-xs font-semibold">{t.status}</td>
                <td className="py-3 px-4 text-right">
                  <button type="button" onClick={() => setEditing(t)} className="p-1.5 text-slate-600 hover:text-[#0b1f3a]">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await deleteDoc(doc(db, 'upcomingTours', t.id));
                        await logAdminAction('DELETE_UPCOMING_TOUR', 'UpcomingTour', `Deleted "${t.tourName}"`, t.id);
                      } catch (err) {
                        handleFirestoreError(err, OperationType.DELETE, `upcomingTours/${t.id}`);
                      }
                    }}
                    className="p-1.5 text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
