import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Database,
  FileText,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Search,
  Settings,
  Shield,
  Sparkles,
  Star,
  Tag,
  Users,
} from 'lucide-react';
import { useTravel } from '../context/TravelContext';
import { formatINR, setPageSeo } from '../lib/utils';
import {
  AdminDestinationsPanel,
  AdminPackagesPanel,
  AdminUpcomingToursPanel,
} from '../components/admin/AdminCatalogPanels';
import {
  AdminBookingsPanel,
  AdminCustomersPanel,
  AdminEnquiriesPanel,
  AdminReviewsPanel,
} from '../components/admin/AdminCrmPanels';
import {
  AdminBlogPanel,
  AdminFaqsPanel,
  AdminGalleryPanel,
  AdminOffersPanel,
  AdminReportsPanel,
  AdminSettingsPanel,
  AdminUsersPanel,
} from '../components/admin/AdminCmsPanels';
import { QrShareCard } from '../components/QrShareCard';

type AdminTab =
  | 'dashboard'
  | 'domestic'
  | 'international'
  | 'destinations'
  | 'upcoming'
  | 'group'
  | 'bookings'
  | 'enquiries'
  | 'customers'
  | 'reviews'
  | 'gallery'
  | 'blog'
  | 'offers'
  | 'faqs'
  | 'testimonials'
  | 'pages'
  | 'seo'
  | 'contact'
  | 'emailTemplates'
  | 'whatsapp'
  | 'payment'
  | 'reports'
  | 'users'
  | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const {
    user,
    authLoading,
    isAdmin,
    adminRole,
    loginWithGoogle,
    logout,
    allPackages,
    upcomingTours,
    bookings,
    enquiries,
    customers,
    allReviews,
    usingStarterCatalog,
    seedStarterCatalog,
  } = useTravel();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [seeding, setSeeding] = useState(false);
  const [seedSuccess, setSeedSuccess] = useState(false);

  useEffect(() => {
    setPageSeo('Admin Dashboard | Shree Vinayak Tour and Travels', 'Agency operations, packages, bookings, and CRM.');
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-600">
        Verifying admin session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center">
          <Shield className="w-10 h-10 text-[#0b1f3a] mx-auto mb-3" />
          <h1 className="font-editorial text-2xl font-bold text-[#0b1f3a] mb-2">
            Admin Portal Sign-In
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Sign in with your authorized Google Admin account to manage packages, bookings, CRM enquiries, and website settings.
          </p>
          <button
            type="button"
            onClick={loginWithGoogle}
            className="w-full py-3 bg-[#0b1f3a] hover:bg-[#132e54] text-white text-sm font-semibold rounded-lg transition-colors"
          >
            Sign in with Google
          </button>
          <div className="mt-4">
            <Link to="/" className="text-xs text-slate-500 hover:underline">
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center">
          <h1 className="text-xl font-bold text-[#0b1f3a] mb-2">Access Restricted</h1>
          <p className="text-sm text-slate-600 mb-4">
            Signed in as <strong>{user.email}</strong>. This account does not have an active admin role assignment.
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2 bg-[#0b1f3a] text-white text-xs font-semibold rounded-lg"
            >
              Switch Account
            </button>
            <Link to="/" className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg">
              Public Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sidebarItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'domestic', label: 'Manage Domestic Packages', icon: <Package className="w-4 h-4" /> },
    { id: 'international', label: 'Manage International Packages', icon: <Globe className="w-4 h-4" /> },
    { id: 'destinations', label: 'Manage Destinations', icon: <MapPin className="w-4 h-4" /> },
    { id: 'upcoming', label: 'Manage Upcoming Tours', icon: <CalendarClock className="w-4 h-4" /> },
    { id: 'group', label: 'Manage Group Tours', icon: <Users className="w-4 h-4" /> },
    { id: 'bookings', label: 'Manage Bookings', icon: <CheckCircle2 className="w-4 h-4" /> },
    { id: 'enquiries', label: 'Manage Enquiries', icon: <FileText className="w-4 h-4" /> },
    { id: 'customers', label: 'Manage Customers', icon: <Users className="w-4 h-4" /> },
    { id: 'reviews', label: 'Manage Reviews', icon: <Star className="w-4 h-4" /> },
    { id: 'gallery', label: 'Manage Gallery', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'blog', label: 'Manage Blog', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'offers', label: 'Manage Offers', icon: <Tag className="w-4 h-4" /> },
    { id: 'faqs', label: 'Manage FAQs', icon: <HelpCircle className="w-4 h-4" /> },
    { id: 'testimonials', label: 'Manage Testimonials', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'pages', label: 'Manage Website Pages', icon: <FileText className="w-4 h-4" /> },
    { id: 'seo', label: 'Manage SEO', icon: <Search className="w-4 h-4" /> },
    { id: 'contact', label: 'Manage Contact Details', icon: <Phone className="w-4 h-4" /> },
    { id: 'emailTemplates', label: 'Email Templates', icon: <Mail className="w-4 h-4" /> },
    { id: 'whatsapp', label: 'WhatsApp Settings', icon: <MessageCircle className="w-4 h-4" /> },
    { id: 'payment', label: 'Payment Settings', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'reports', label: 'Reports & Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'users', label: 'Admin Users & Roles', icon: <Shield className="w-4 h-4" /> },
    { id: 'settings', label: 'Website Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const domesticCount = allPackages.filter((p) => p.category === 'Domestic').length;
  const internationalCount = allPackages.filter((p) => p.category === 'International').length;
  const pendingBookings = bookings.filter((b) => !b.paymentVerified && b.status !== 'Cancelled').length;
  const confirmedBookings = bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Advance Paid' || b.status === 'Completed').length;
  const newEnquiries = enquiries.filter((e) => e.status === 'New').length;
  const confirmedRevenue = bookings
    .filter((b) => b.status === 'Confirmed' || b.status === 'Advance Paid' || b.status === 'Completed')
    .reduce((sum, b) => sum + Number(b.packageTotal || 0), 0);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedStarterCatalog();
      setSeedSuccess(true);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Admin Sidebar (25 items including Logout) */}
      <aside className="lg:w-72 bg-[#0b1f3a] text-slate-200 flex flex-col shrink-0">
        <div className="p-5 border-b border-slate-800">
          <Link to="/" className="font-editorial text-lg font-bold text-white block">
            Shree Vinayak Admin
          </Link>
          <div className="text-xs text-slate-400 mt-1 truncate">
            {user.email} · {adminRole}
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)]">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors ${
                activeTab === item.id
                  ? 'bg-amber-400 text-[#0b1f3a] font-semibold'
                  : 'text-slate-300 hover:bg-[#132e54] hover:text-white'
              }`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-800">
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-red-300 hover:bg-red-950/50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="text-sm font-medium text-slate-600">
            Admin Workspace / <strong className="text-[#0b1f3a]">{sidebarItems.find((i) => i.id === activeTab)?.label}</strong>
          </div>
          <Link
            to="/"
            className="px-3.5 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            View Live Website
          </Link>
        </header>

        <main className="p-6 sm:p-8 flex-1 overflow-x-hidden space-y-8">
          {usingStarterCatalog && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold text-[#0b1f3a] flex items-center gap-2">
                  <Database className="w-4 h-4 text-amber-700" />
                  <span>Starter Sample Catalog Active</span>
                </h2>
                <p className="text-xs text-slate-700 mt-1">
                  Your live Firestore catalog is empty. Import the starter sample destinations, packages, upcoming tours, FAQs, and blogs into Firestore so you can edit or delete them directly.
                </p>
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className="px-4 py-2 bg-[#0b1f3a] text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                {seeding ? 'Importing...' : 'Publish Starter Catalog to Firestore'}
              </button>
            </div>
          )}

          {seedSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
              Starter catalog published to Firestore. All items are now live and editable below.
            </div>
          )}

          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-editorial text-3xl font-bold text-[#0b1f3a]">Operations Overview</h1>
                <p className="text-xs text-slate-500 mt-1">Real-time platform metrics across packages, departures, bookings, and CRM leads.</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Packages', val: allPackages.length },
                  { label: 'Domestic Packages', val: domesticCount },
                  { label: 'International Packages', val: internationalCount },
                  { label: 'Upcoming Tours', val: upcomingTours.length },
                  { label: 'Total Bookings', val: bookings.length },
                  { label: 'Pending Bookings', val: pendingBookings },
                  { label: 'Confirmed Bookings', val: confirmedBookings },
                  { label: 'Total Enquiries', val: enquiries.length },
                  { label: 'New Enquiries', val: newEnquiries },
                  { label: 'Saved Customers', val: customers.length },
                  { label: 'Submitted Reviews', val: allReviews.length },
                  { label: 'Confirmed Revenue', val: formatINR(confirmedRevenue) },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white border border-slate-200 rounded-xl p-5">
                    <div className="text-xs text-slate-500">{kpi.label}</div>
                    <div className="text-2xl font-bold text-[#0b1f3a] tabular-nums mt-1">{kpi.val}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex justify-between items-center mb-3">
                    <h2 className="text-sm font-bold text-[#0b1f3a]">Recent Bookings</h2>
                    <button type="button" onClick={() => setActiveTab('bookings')} className="text-xs font-semibold text-[#0284c7]">
                      Manage all →
                    </button>
                  </div>
                  {bookings.length === 0 ? (
                    <p className="text-xs text-slate-500">No bookings yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs">
                      {bookings.slice(0, 5).map((b) => (
                        <div key={b.id} className="py-2.5 flex justify-between gap-2">
                          <div>
                            <span className="font-mono font-semibold">{b.referenceNumber}</span> · {b.fullName}
                          </div>
                          <span className="font-semibold text-slate-700">{b.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex justify-between items-center mb-3">
                    <h2 className="text-sm font-bold text-[#0b1f3a]">Latest CRM Enquiries</h2>
                    <button type="button" onClick={() => setActiveTab('enquiries')} className="text-xs font-semibold text-[#0284c7]">
                      Open CRM →
                    </button>
                  </div>
                  {enquiries.length === 0 ? (
                    <p className="text-xs text-slate-500">No enquiries yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs">
                      {enquiries.slice(0, 5).map((e) => (
                        <div key={e.id} className="py-2.5 flex justify-between gap-2">
                          <div>
                            <span className="font-mono font-semibold">{e.enquiryId}</span> · {e.customerName} ({e.destination})
                          </div>
                          <span className="font-semibold text-slate-700">{e.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <QrShareCard
                title="Website QR Code (Mobile Redirect & Testing)"
                subtitle="Scan with any phone camera to open the live Shree Vinayak Tour and Travels website, or download PNG for brochures and visiting cards."
              />
            </div>
          )}

          {activeTab === 'domestic' && <AdminPackagesPanel filterMode="Domestic" />}
          {activeTab === 'international' && <AdminPackagesPanel filterMode="International" />}
          {activeTab === 'group' && <AdminPackagesPanel filterMode="Group" />}
          {activeTab === 'destinations' && <AdminDestinationsPanel />}
          {activeTab === 'upcoming' && <AdminUpcomingToursPanel />}
          {activeTab === 'bookings' && <AdminBookingsPanel />}
          {activeTab === 'enquiries' && <AdminEnquiriesPanel />}
          {activeTab === 'customers' && <AdminCustomersPanel />}
          {(activeTab === 'reviews' || activeTab === 'testimonials') && <AdminReviewsPanel />}
          {activeTab === 'gallery' && <AdminGalleryPanel />}
          {activeTab === 'blog' && <AdminBlogPanel />}
          {activeTab === 'offers' && <AdminOffersPanel />}
          {activeTab === 'faqs' && <AdminFaqsPanel />}
          {activeTab === 'reports' && <AdminReportsPanel />}
          {activeTab === 'users' && <AdminUsersPanel />}
          {(activeTab === 'pages' ||
            activeTab === 'seo' ||
            activeTab === 'contact' ||
            activeTab === 'emailTemplates' ||
            activeTab === 'whatsapp' ||
            activeTab === 'payment' ||
            activeTab === 'settings') && (
            <AdminSettingsPanel
              sectionLabel={sidebarItems.find((i) => i.id === activeTab)?.label || 'Website Settings'}
            />
          )}
        </main>
      </div>
    </div>
  );
};
