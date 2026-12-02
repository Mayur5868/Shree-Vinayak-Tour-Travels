import React, { useEffect, useMemo, useState } from 'react';
import { Download, Edit3, Plus, Save, Trash2 } from 'lucide-react';
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useTravel } from '../../context/TravelContext';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { downloadCsv, formatINR, slugify } from '../../lib/utils';
import {
  IMG_BALI,
  IMG_DUBAI,
  IMG_HERO_KASHMIR,
  IMG_KERALA,
  IMG_LADAKH,
  IMG_RAJASTHAN,
} from '../../data/seedCatalog';
import type { AdminUser, BlogArticle, EmailTemplate, FaqItem, GalleryItem, OfferItem, WebsiteSettings } from '../../types/travel';

const IMAGE_PRESETS = [
  { label: 'Kashmir Dal Lake', url: IMG_HERO_KASHMIR },
  { label: 'Rajasthan Palace', url: IMG_RAJASTHAN },
  { label: 'Kerala Backwaters', url: IMG_KERALA },
  { label: 'Ladakh Lake', url: IMG_LADAKH },
  { label: 'Dubai Marina', url: IMG_DUBAI },
  { label: 'Bali Temple', url: IMG_BALI },
];

export const AdminBlogPanel: React.FC = () => {
  const { allBlogs, logAdminAction } = useTravel();
  const [editing, setEditing] = useState<BlogArticle | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const id = editing.id.replace(/[^a-zA-Z0-9_-]/g, '-');
    const { id: _id, ...rest } = editing;
    try {
      await setDoc(doc(db, 'blogs', id), {
        ...rest,
        slug: slugify(rest.slug || rest.title),
      });
      await logAdminAction('UPSERT_BLOG', 'BlogArticle', `Saved article "${rest.title}"`, id);
      setEditing(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'blogs');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a]">Manage Travel Blog</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: `blog-${Date.now()}`,
              slug: '',
              title: '',
              category: 'Destination Guides',
              tags: ['Travel Tips'],
              author: 'Shree Vinayak Editorial Desk',
              excerpt: '',
              content: '',
              featuredImage: IMG_HERO_KASHMIR,
              published: true,
              publishedAt: new Date().toISOString().split('T')[0],
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#0b1f3a] text-white text-xs font-semibold rounded-lg"
        >
          <Plus className="w-4 h-4" />
          <span>New Article</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-slate-300 rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input type="text" required placeholder="Article Title" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
              {['Travel Tips', 'Destination Guides', 'Budget Travel', 'International Travel', 'Domestic Travel', 'Honeymoon Travel', 'Family Holidays', 'Adventure Travel', 'Visa Guides', 'Travel Safety'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input type="text" required placeholder="Author" value={editing.author} onChange={(e) => setEditing({ ...editing, author: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <input type="date" required value={editing.publishedAt} onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <select value={editing.featuredImage} onChange={(e) => setEditing({ ...editing, featuredImage: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
              {IMAGE_PRESETS.map((i) => <option key={i.url} value={i.url}>{i.label}</option>)}
            </select>
          </div>
          <input type="text" required placeholder="Short Excerpt" value={editing.excerpt} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          <textarea rows={6} required placeholder="Full article content..." value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-[#0b1f3a] text-white rounded-lg text-xs font-semibold">Publish Article</button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {allBlogs.map((b) => (
          <div key={b.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-[#0b1f3a]">{b.title}</div>
              <div className="text-xs text-slate-500">{b.category} · {b.publishedAt}</div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setEditing(b)} className="p-1.5 text-slate-600"><Edit3 className="w-4 h-4" /></button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await deleteDoc(doc(db, 'blogs', b.id));
                    await logAdminAction('DELETE_BLOG', 'BlogArticle', `Deleted article "${b.title}"`, b.id);
                  } catch (err) {
                    handleFirestoreError(err, OperationType.DELETE, `blogs/${b.id}`);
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
    </div>
  );
};

export const AdminOffersPanel: React.FC = () => {
  const { allOffers, logAdminAction } = useTravel();
  const [editing, setEditing] = useState<OfferItem | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const id = editing.id.replace(/[^a-zA-Z0-9_-]/g, '-');
    const { id: _id, ...rest } = editing;
    try {
      await setDoc(doc(db, 'offers', id), rest);
      await logAdminAction('UPSERT_OFFER', 'Offer', `Saved offer "${rest.title}"`, id);
      setEditing(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'offers');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a]">Manage Special Offers</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: `offer-${Date.now()}`,
              title: '',
              code: 'VINAYAK26',
              discountText: 'Save ₹2,500 per person',
              description: '',
              validUntil: '2027-06-30',
              scope: 'All Tours',
              active: true,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#0b1f3a] text-white text-xs font-semibold rounded-lg"
        >
          <Plus className="w-4 h-4" />
          <span>Add Offer</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-slate-300 rounded-xl p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" required placeholder="Offer Title" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <input type="text" required placeholder="Promo Code" value={editing.code} onChange={(e) => setEditing({ ...editing, code: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono" />
            <input type="text" required placeholder="Discount Headline" value={editing.discountText} onChange={(e) => setEditing({ ...editing, discountText: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="date" required value={editing.validUntil} onChange={(e) => setEditing({ ...editing, validUntil: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <input type="text" placeholder="Applicable Scope" value={editing.scope || ''} onChange={(e) => setEditing({ ...editing, scope: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <textarea rows={2} required placeholder="Offer Description" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-[#0b1f3a] text-white rounded-lg text-xs font-semibold">Save Offer</button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {allOffers.map((o) => (
          <div key={o.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-[#0b1f3a]">{o.title} <span className="font-mono text-xs text-amber-700 ml-2">{o.code}</span></div>
              <div className="text-xs text-slate-500">{o.discountText} · Valid till {o.validUntil}</div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setEditing(o)} className="p-1.5 text-slate-600"><Edit3 className="w-4 h-4" /></button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await deleteDoc(doc(db, 'offers', o.id));
                    await logAdminAction('DELETE_OFFER', 'Offer', `Deleted offer "${o.title}"`, o.id);
                  } catch (err) {
                    handleFirestoreError(err, OperationType.DELETE, `offers/${o.id}`);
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
    </div>
  );
};

export const AdminFaqsPanel: React.FC = () => {
  const { allFaqs, logAdminAction } = useTravel();
  const [editing, setEditing] = useState<FaqItem | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const id = editing.id.replace(/[^a-zA-Z0-9_-]/g, '-');
    const { id: _id, ...rest } = editing;
    try {
      await setDoc(doc(db, 'faqs', id), {
        ...rest,
        order: Math.max(1, Math.floor(Number(rest.order) || 1)),
      });
      await logAdminAction('UPSERT_FAQ', 'FaqItem', `Saved FAQ "${rest.question}"`, id);
      setEditing(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'faqs');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a]">Manage FAQs</h2>
        <button
          type="button"
          onClick={() => setEditing({ id: `faq-${Date.now()}`, category: 'General', question: '', answer: '', order: allFaqs.length + 1, published: true })}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#0b1f3a] text-white text-xs font-semibold rounded-lg"
        >
          <Plus className="w-4 h-4" />
          <span>Add FAQ</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-slate-300 rounded-xl p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" required placeholder="Category" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <input type="number" min={1} value={editing.order} onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums" />
          </div>
          <input type="text" required placeholder="Question" value={editing.question} onChange={(e) => setEditing({ ...editing, question: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          <textarea rows={3} required placeholder="Answer" value={editing.answer} onChange={(e) => setEditing({ ...editing, answer: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-[#0b1f3a] text-white rounded-lg text-xs font-semibold">Save FAQ</button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {allFaqs.map((f) => (
          <div key={f.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-[#0b1f3a]">{f.question}</div>
              <div className="text-xs text-slate-500">{f.category}</div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setEditing(f)} className="p-1.5 text-slate-600"><Edit3 className="w-4 h-4" /></button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await deleteDoc(doc(db, 'faqs', f.id));
                    await logAdminAction('DELETE_FAQ', 'FaqItem', `Deleted FAQ "${f.question}"`, f.id);
                  } catch (err) {
                    handleFirestoreError(err, OperationType.DELETE, `faqs/${f.id}`);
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
    </div>
  );
};

export const AdminGalleryPanel: React.FC = () => {
  const { allGallery, logAdminAction } = useTravel();
  const [title, setTitle] = useState('');
  const [destinationName, setDestinationName] = useState('Kashmir');
  const [category, setCategory] = useState('Domestic');
  const [imageUrl, setImageUrl] = useState(IMG_HERO_KASHMIR);
  const [caption, setCaption] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `gal-${Date.now()}`;
    const item: Omit<GalleryItem, 'id'> = {
      title: title.trim().slice(0, 140),
      destinationName: destinationName.trim().slice(0, 120),
      category,
      imageUrl,
      caption: caption.trim().slice(0, 400),
      published: true,
    };
    try {
      await setDoc(doc(db, 'gallery', id), item);
      await logAdminAction('ADD_GALLERY', 'GalleryItem', `Added gallery item "${item.title}"`, id);
      setTitle('');
      setCaption('');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'gallery');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a]">Manage Travel Gallery</h2>
      <form onSubmit={handleAdd} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
        <input type="text" required placeholder="Photo Title" value={title} onChange={(e) => setTitle(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
        <input type="text" required placeholder="Destination" value={destinationName} onChange={(e) => setDestinationName(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
          <option>Domestic</option>
          <option>International</option>
        </select>
        <select value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
          {IMAGE_PRESETS.map((p) => <option key={p.url} value={p.url}>{p.label}</option>)}
        </select>
        <button type="submit" className="px-4 py-2 bg-[#0b1f3a] text-white text-xs font-semibold rounded-lg">Add Photo</button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {allGallery.map((g) => (
          <div key={g.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-sm text-[#0b1f3a]">{g.title}</div>
              <div className="text-xs text-slate-500">{g.destinationName} · {g.category}</div>
            </div>
            <button
              type="button"
              onClick={async () => {
                try {
                  await deleteDoc(doc(db, 'gallery', g.id));
                  await logAdminAction('DELETE_GALLERY', 'GalleryItem', `Deleted gallery item "${g.title}"`, g.id);
                } catch (err) {
                  handleFirestoreError(err, OperationType.DELETE, `gallery/${g.id}`);
                }
              }}
              className="text-red-600 p-1"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminSettingsPanel: React.FC<{ sectionLabel: string }> = ({ sectionLabel }) => {
  const { settings, emailTemplates, logAdminAction } = useTravel();
  const [form, setForm] = useState<WebsiteSettings>(settings);
  const [savedMsg, setSavedMsg] = useState('');
  const [editingTpl, setEditingTpl] = useState<EmailTemplate | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'websiteSettings', 'public'), form);
      await logAdminAction('UPDATE_SETTINGS', 'WebsiteSettings', `Updated settings (${sectionLabel})`, 'public');
      setSavedMsg('Website settings saved and synced.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'websiteSettings/public');
    }
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTpl) return;
    const { id, ...rest } = editingTpl;
    try {
      await setDoc(doc(db, 'emailTemplates', id), { ...rest, updatedAt: new Date().toISOString() });
      await logAdminAction('UPDATE_EMAIL_TEMPLATE', 'EmailTemplate', `Updated template ${rest.name}`, id);
      setEditingTpl(null);
      setSavedMsg('Email template updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `emailTemplates/${id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a]">{sectionLabel}</h2>
        {savedMsg && <p className="text-xs text-emerald-700 mt-1">{savedMsg}</p>}
      </div>

      <form onSubmit={handleSaveSettings} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Company Name</label>
            <input type="text" required value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input type="text" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Digits (Country Code + Number)</label>
            <input type="text" required value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Official Email</label>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Office Address</label>
            <input type="text" value={form.officeAddress || ''} onChange={(e) => setForm({ ...form, officeAddress: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Headline</label>
            <input type="text" value={form.heroHeadline || ''} onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Subtitle</label>
            <input type="text" value={form.heroSubtitle || ''} onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">SEO Title</label>
            <input type="text" value={form.seoTitle || ''} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">SEO Meta Description</label>
            <input type="text" value={form.seoDescription || ''} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">UPI ID for Advance Payments</label>
            <input type="text" value={form.upiId || ''} onChange={(e) => setForm({ ...form, upiId: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Google Analytics Measurement ID</label>
            <input type="text" placeholder="G-XXXXXXXXXX" value={form.gaMeasurementId || ''} onChange={(e) => setForm({ ...form, gaMeasurementId: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">About Us Content</label>
          <textarea rows={3} value={form.aboutContent || ''} onChange={(e) => setForm({ ...form, aboutContent: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Verification Instructions</label>
          <textarea rows={2} value={form.paymentInstructions || ''} onChange={(e) => setForm({ ...form, paymentInstructions: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
        </div>
        <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0b1f3a] text-white text-xs font-semibold rounded-lg">
          <Save className="w-4 h-4" />
          <span>Save Settings</span>
        </button>
      </form>

      {/* Email Templates */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#0b1f3a]">Email Templates</h3>
        {editingTpl && (
          <form onSubmit={handleSaveTemplate} className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
            <input type="text" required value={editingTpl.subject} onChange={(e) => setEditingTpl({ ...editingTpl, subject: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded bg-white" />
            <textarea rows={4} required value={editingTpl.body} onChange={(e) => setEditingTpl({ ...editingTpl, body: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded bg-white" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingTpl(null)} className="px-3 py-1.5 border border-slate-300 rounded text-xs">Cancel</button>
              <button type="submit" className="px-3 py-1.5 bg-[#0b1f3a] text-white rounded text-xs font-semibold">Save Template</button>
            </div>
          </form>
        )}
        <div className="divide-y divide-slate-100">
          {emailTemplates.map((tpl) => (
            <div key={tpl.id} className="py-3 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-slate-900">{tpl.name}</div>
                <div className="text-xs text-slate-500">{tpl.subject}</div>
              </div>
              <button type="button" onClick={() => setEditingTpl(tpl)} className="text-xs font-semibold text-[#0284c7] hover:underline">
                Edit Template
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AdminReportsPanel: React.FC = () => {
  const { bookings, enquiries, upcomingTours } = useTravel();

  const stats = useMemo(() => {
    const confirmedBookings = bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Advance Paid' || b.status === 'Completed');
    const totalRevenue = confirmedBookings.reduce((acc, b) => acc + Number(b.packageTotal || 0), 0);
    const pendingRevenue = bookings
      .filter((b) => b.status !== 'Cancelled' && !b.paymentVerified)
      .reduce((acc, b) => acc + Number(b.advanceAmount || 0), 0);
    const convertedEnquiries = enquiries.filter((e) => e.status === 'Converted').length;
    const conversionRate = enquiries.length ? Math.round((convertedEnquiries / enquiries.length) * 100) : 0;

    const destCounts: Record<string, number> = {};
    bookings.forEach((b) => {
      destCounts[b.destinationName] = (destCounts[b.destinationName] || 0) + 1;
    });
    const topDestinations = Object.entries(destCounts).sort((a, b) => b[1] - a[1]);

    return { totalRevenue, pendingRevenue, confirmedCount: confirmedBookings.length, conversionRate, topDestinations };
  }, [bookings, enquiries]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a]">Reports &amp; Analytics</h2>
        <button
          type="button"
          onClick={() =>
            downloadCsv('vinayak-analytics-report.csv', [
              {
                TotalBookings: bookings.length,
                ConfirmedBookings: stats.confirmedCount,
                ConfirmedRevenueINR: stats.totalRevenue,
                PendingAdvancesINR: stats.pendingRevenue,
                TotalEnquiries: enquiries.length,
                EnquiryConversionPercent: stats.conversionRate,
              },
            ])
          }
          className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 bg-white rounded-lg text-xs font-semibold"
        >
          <Download className="w-4 h-4" />
          <span>Export Summary CSV</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Confirmed Revenue</div>
          <div className="text-2xl font-bold text-[#0b1f3a] tabular-nums mt-1">{formatINR(stats.totalRevenue)}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Pending Advances</div>
          <div className="text-2xl font-bold text-amber-700 tabular-nums mt-1">{formatINR(stats.pendingRevenue)}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Enquiry Conversion Rate</div>
          <div className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">{stats.conversionRate}%</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Upcoming Departures</div>
          <div className="text-2xl font-bold text-[#0b1f3a] tabular-nums mt-1">{upcomingTours.length}</div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-base font-bold text-[#0b1f3a] mb-3">Popular Booked Destinations</h3>
        {stats.topDestinations.length === 0 ? (
          <p className="text-sm text-slate-500">Booking volume breakdown appears here as reservations arrive.</p>
        ) : (
          <div className="space-y-2 text-sm">
            {stats.topDestinations.map(([dest, count]) => (
              <div key={dest} className="flex justify-between border-b border-slate-100 pb-2">
                <span>{dest}</span>
                <span className="font-semibold tabular-nums">{count} bookings</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const AdminUsersPanel: React.FC = () => {
  const { adminUsers, auditLogs, logAdminAction } = useTravel();
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<AdminUser['role']>('Tour Manager');

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUid = uid.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanUid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || !name.trim()) return;
    try {
      await setDoc(doc(db, 'admins', cleanUid), {
        uid: cleanUid,
        email: cleanEmail,
        name: name.trim().slice(0, 120),
        role,
        active: true,
        createdAt: serverTimestamp(),
      });
      await logAdminAction('ADD_ADMIN_USER', 'AdminUser', `Granted ${role} role to ${cleanEmail}`, cleanUid);
      setUid('');
      setEmail('');
      setName('');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `admins/${cleanUid}`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h2 className="font-editorial text-2xl font-bold text-[#0b1f3a]">Admin Users &amp; Roles</h2>
        <form onSubmit={handleAddAdmin} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3">
          <input type="text" required placeholder="Firebase Auth UID" value={uid} onChange={(e) => setUid(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          <input type="email" required placeholder="Staff Google Email" value={email} onChange={(e) => setEmail(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          <input type="text" required placeholder="Staff Name" value={name} onChange={(e) => setName(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          <select value={role} onChange={(e) => setRole(e.target.value as AdminUser['role'])} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
            <option>Super Admin</option>
            <option>Tour Manager</option>
            <option>Sales Executive</option>
            <option>Content Editor</option>
          </select>
          <button type="submit" className="px-4 py-2 bg-[#0b1f3a] text-white text-xs font-semibold rounded-lg">Add Staff</button>
        </form>

        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">UID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {adminUsers.map((a) => (
                <tr key={a.id}>
                  <td className="py-3 px-4 font-semibold">{a.name}</td>
                  <td className="py-3 px-4">{a.email}</td>
                  <td className="py-3 px-4">{a.role}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-500">{a.uid}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-base font-bold text-[#0b1f3a]">Recent Audit Logs</h3>
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-72 overflow-y-auto">
          {auditLogs.slice(0, 20).map((log) => (
            <div key={log.id} className="p-3 text-xs flex justify-between gap-4">
              <span><strong>{log.action}</strong> — {log.summary}</span>
              <span className="text-slate-500">{log.actorEmail}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
