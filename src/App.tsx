import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TravelProvider } from './context/TravelContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppFab } from './components/WhatsAppFab';
import { HomePage } from './pages/HomePage';
import { PackagesListPage } from './pages/PackagesListPage';
import { DestinationDetailPage } from './pages/DestinationDetailPage';
import { PackageDetailPage } from './pages/PackageDetailPage';
import { UpcomingToursPage } from './pages/UpcomingToursPage';
import { AdvanceBookingPage } from './pages/AdvanceBookingPage';
import { CustomEnquiryPage } from './pages/CustomEnquiryPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { BlogDetailPage, BlogListPage } from './pages/BlogPages';
import {
  AboutPage,
  ContactPage,
  FaqsPage,
  GalleryPage,
  LegalPolicyPage,
  TravelGuidePage,
} from './pages/EditorialPages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const AppShell: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {!isAdminRoute && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/domestic-tours" element={<PackagesListPage mode="domestic" />} />
          <Route path="/international-tours" element={<PackagesListPage mode="international" />} />
          <Route path="/packages" element={<PackagesListPage mode="all" />} />
          <Route path="/packages/:slug" element={<PackageDetailPage />} />
          <Route path="/upcoming-tours" element={<UpcomingToursPage />} />
          <Route path="/group-tours" element={<PackagesListPage mode="group" />} />
          <Route path="/custom-tour" element={<CustomEnquiryPage />} />
          <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
          <Route path="/book" element={<AdvanceBookingPage />} />
          <Route path="/enquiry" element={<CustomEnquiryPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/blog" element={<BlogListPage />} />
          <Route path="/blog/:slug" element={<BlogDetailPage />} />
          <Route path="/travel-guide" element={<TravelGuidePage />} />
          <Route path="/faqs" element={<FaqsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<LegalPolicyPage type="privacy" />} />
          <Route path="/terms-and-conditions" element={<LegalPolicyPage type="terms" />} />
          <Route path="/cancellation-policy" element={<LegalPolicyPage type="cancellation" />} />
          <Route path="/payment-policy" element={<LegalPolicyPage type="payment" />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <WhatsAppFab />}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <TravelProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </TravelProvider>
    </ErrorBoundary>
  );
}
