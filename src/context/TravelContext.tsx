import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
} from '../lib/firebase';
import {
  DEFAULT_WEBSITE_SETTINGS,
  STARTER_BLOGS,
  STARTER_DESTINATIONS,
  STARTER_EMAIL_TEMPLATES,
  STARTER_FAQS,
  STARTER_GALLERY,
  STARTER_OFFERS,
  STARTER_PACKAGES,
  STARTER_UPCOMING_TOURS,
} from '../data/seedCatalog';
import type {
  AdminUser,
  AuditLog,
  BlogArticle,
  Booking,
  CustomerRecord,
  Destination,
  EmailTemplate,
  Enquiry,
  FaqItem,
  GalleryItem,
  OfferItem,
  ReviewItem,
  TourPackage,
  UpcomingTour,
  WebsiteSettings,
} from '../types/travel';

interface TravelContextValue {
  user: User | null;
  authLoading: boolean;
  isAdmin: boolean;
  adminRole: string | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;

  settings: WebsiteSettings;
  destinations: Destination[];
  allDestinations: Destination[];
  packages: TourPackage[];
  allPackages: TourPackage[];
  upcomingTours: UpcomingTour[];
  allUpcomingTours: UpcomingTour[];
  blogs: BlogArticle[];
  allBlogs: BlogArticle[];
  offers: OfferItem[];
  allOffers: OfferItem[];
  faqs: FaqItem[];
  allFaqs: FaqItem[];
  gallery: GalleryItem[];
  allGallery: GalleryItem[];
  reviews: ReviewItem[];
  allReviews: ReviewItem[];

  bookings: Booking[];
  enquiries: Enquiry[];
  myBookings: Booking[];
  myEnquiries: Enquiry[];
  customers: CustomerRecord[];
  adminUsers: AdminUser[];
  emailTemplates: EmailTemplate[];
  auditLogs: AuditLog[];

  usingStarterCatalog: boolean;
  seedStarterCatalog: () => Promise<void>;
  logAdminAction: (action: string, entityType: string, summary: string, entityId?: string) => Promise<void>;
}

const TravelContext = createContext<TravelContextValue | null>(null);

export const TravelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRole, setAdminRole] = useState<string | null>(null);

  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [dbDestinations, setDbDestinations] = useState<Destination[] | null>(null);
  const [adminAllDestinations, setAdminAllDestinations] = useState<Destination[]>([]);
  const [dbPackages, setDbPackages] = useState<TourPackage[] | null>(null);
  const [adminAllPackages, setAdminAllPackages] = useState<TourPackage[]>([]);
  const [dbUpcoming, setDbUpcoming] = useState<UpcomingTour[] | null>(null);
  const [adminAllUpcoming, setAdminAllUpcoming] = useState<UpcomingTour[]>([]);
  const [dbBlogs, setDbBlogs] = useState<BlogArticle[] | null>(null);
  const [adminAllBlogs, setAdminAllBlogs] = useState<BlogArticle[]>([]);
  const [dbOffers, setDbOffers] = useState<OfferItem[] | null>(null);
  const [adminAllOffers, setAdminAllOffers] = useState<OfferItem[]>([]);
  const [dbFaqs, setDbFaqs] = useState<FaqItem[] | null>(null);
  const [adminAllFaqs, setAdminAllFaqs] = useState<FaqItem[]>([]);
  const [dbGallery, setDbGallery] = useState<GalleryItem[] | null>(null);
  const [adminAllGallery, setAdminAllGallery] = useState<GalleryItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [allReviews, setAllReviews] = useState<ReviewItem[]>([]);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [myEnquiries, setMyEnquiries] = useState<Enquiry[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>(STARTER_EMAIL_TEMPLATES);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        if (currentUser.email === PRIMARY_ADMIN_EMAIL) {
          setIsAdmin(true);
          setAdminRole('Super Admin');
        } else {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
            if (adminSnap.exists() && adminSnap.data().active === true) {
              setIsAdmin(true);
              setAdminRole(String(adminSnap.data().role || 'Tour Manager'));
            } else {
              setIsAdmin(false);
              setAdminRole(null);
            }
          } catch {
            setIsAdmin(false);
            setAdminRole(null);
          }
        }
      } else {
        setIsAdmin(false);
        setAdminRole(null);
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  // Public catalog real-time listeners
  useEffect(() => {
    const unsubSettings = onSnapshot(
      doc(db, 'websiteSettings', 'public'),
      (snap) => {
        if (snap.exists()) {
          setSettings({ ...DEFAULT_WEBSITE_SETTINGS, ...(snap.data() as WebsiteSettings) });
        }
      },
      (err) => {
        console.warn('Settings listener fallback:', err.message);
      }
    );

    const unsubDest = onSnapshot(
      query(collection(db, 'destinations'), where('published', '==', true)),
      (snap) => {
        setDbDestinations(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Destination, 'id'>) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'destinations')
    );

    const unsubPkg = onSnapshot(
      query(collection(db, 'packages'), where('published', '==', true)),
      (snap) => {
        setDbPackages(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TourPackage, 'id'>) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'packages')
    );

    const unsubUpcoming = onSnapshot(
      query(collection(db, 'upcomingTours'), where('published', '==', true)),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UpcomingTour, 'id'>) }));
        list.sort((a, b) => a.departureDate.localeCompare(b.departureDate));
        setDbUpcoming(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'upcomingTours')
    );

    const unsubBlogs = onSnapshot(
      query(collection(db, 'blogs'), where('published', '==', true)),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BlogArticle, 'id'>) }));
        list.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
        setDbBlogs(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'blogs')
    );

    const unsubOffers = onSnapshot(
      query(collection(db, 'offers'), where('active', '==', true)),
      (snap) => {
        setDbOffers(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OfferItem, 'id'>) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'offers')
    );

    const unsubFaqs = onSnapshot(
      query(collection(db, 'faqs'), where('published', '==', true)),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FaqItem, 'id'>) }));
        list.sort((a, b) => a.order - b.order);
        setDbFaqs(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'faqs')
    );

    const unsubGallery = onSnapshot(
      query(collection(db, 'gallery'), where('published', '==', true)),
      (snap) => {
        setDbGallery(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'gallery')
    );

    const unsubReviews = onSnapshot(
      query(collection(db, 'reviews'), where('approved', '==', true)),
      (snap) => {
        setReviews(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewItem, 'id'>) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'reviews')
    );

    return () => {
      unsubSettings();
      unsubDest();
      unsubPkg();
      unsubUpcoming();
      unsubBlogs();
      unsubOffers();
      unsubFaqs();
      unsubGallery();
      unsubReviews();
    };
  }, []);

  // Signed-in customer's own bookings & enquiries
  useEffect(() => {
    if (!user || !user.emailVerified) {
      setMyBookings([]);
      setMyEnquiries([]);
      return;
    }

    const getTsMillis = (val: unknown): number => {
      if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
        return (val as { toMillis: () => number }).toMillis();
      }
      return 0;
    };

    const unsubMyBookings = onSnapshot(
      query(collection(db, 'bookings'), where('customerUid', '==', user.uid)),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) }));
        list.sort((a, b) => getTsMillis(b.createdAt) - getTsMillis(a.createdAt));
        setMyBookings(list);
      },
      (err) => console.warn('Customer bookings listener:', err.message)
    );

    const unsubMyEnquiries = onSnapshot(
      query(collection(db, 'enquiries'), where('customerUid', '==', user.uid)),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Enquiry, 'id'>) }));
        list.sort((a, b) => getTsMillis(b.createdAt) - getTsMillis(a.createdAt));
        setMyEnquiries(list);
      },
      (err) => console.warn('Customer enquiries listener:', err.message)
    );

    return () => {
      unsubMyBookings();
      unsubMyEnquiries();
    };
  }, [user]);

  // Admin-only listeners
  useEffect(() => {
    if (!isAdmin) {
      setBookings([]);
      setEnquiries([]);
      setCustomers([]);
      setAdminUsers([]);
      setAuditLogs([]);
      setAllReviews([]);
      return;
    }

    const getTsMillis = (val: unknown): number => {
      if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
        return (val as { toMillis: () => number }).toMillis();
      }
      return 0;
    };

    const unsubs = [
      onSnapshot(
        collection(db, 'bookings'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) }));
          list.sort((a, b) => getTsMillis(b.createdAt) - getTsMillis(a.createdAt));
          setBookings(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'bookings')
      ),
      onSnapshot(
        collection(db, 'enquiries'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Enquiry, 'id'>) }));
          list.sort((a, b) => getTsMillis(b.createdAt) - getTsMillis(a.createdAt));
          setEnquiries(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'enquiries')
      ),
      onSnapshot(
        collection(db, 'customers'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CustomerRecord, 'id'>) }));
          list.sort((a, b) => getTsMillis(b.createdAt) - getTsMillis(a.createdAt));
          setCustomers(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'customers')
      ),
      onSnapshot(
        collection(db, 'destinations'),
        (snap) => {
          setAdminAllDestinations(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Destination, 'id'>) })));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'destinations')
      ),
      onSnapshot(
        collection(db, 'packages'),
        (snap) => {
          setAdminAllPackages(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TourPackage, 'id'>) })));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'packages')
      ),
      onSnapshot(
        collection(db, 'upcomingTours'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UpcomingTour, 'id'>) }));
          list.sort((a, b) => a.departureDate.localeCompare(b.departureDate));
          setAdminAllUpcoming(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'upcomingTours')
      ),
      onSnapshot(
        collection(db, 'blogs'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BlogArticle, 'id'>) }));
          list.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
          setAdminAllBlogs(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'blogs')
      ),
      onSnapshot(
        collection(db, 'offers'),
        (snap) => {
          setAdminAllOffers(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OfferItem, 'id'>) })));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'offers')
      ),
      onSnapshot(
        collection(db, 'faqs'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FaqItem, 'id'>) }));
          list.sort((a, b) => a.order - b.order);
          setAdminAllFaqs(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'faqs')
      ),
      onSnapshot(
        collection(db, 'gallery'),
        (snap) => {
          setAdminAllGallery(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) })));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'gallery')
      ),
      onSnapshot(
        collection(db, 'reviews'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewItem, 'id'>) }));
          list.sort((a, b) => getTsMillis(b.createdAt) - getTsMillis(a.createdAt));
          setAllReviews(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'reviews')
      ),
      onSnapshot(
        collection(db, 'admins'),
        (snap) => {
          setAdminUsers(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminUser, 'id'>) })));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'admins')
      ),
      onSnapshot(
        collection(db, 'emailTemplates'),
        (snap) => {
          if (snap.docs.length > 0) {
            setEmailTemplates(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EmailTemplate, 'id'>) })));
          }
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'emailTemplates')
      ),
      onSnapshot(
        collection(db, 'auditLogs'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuditLog, 'id'>) }));
          list.sort((a, b) => getTsMillis(b.createdAt) - getTsMillis(a.createdAt));
          setAuditLogs(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'auditLogs')
      ),
    ];

    return () => unsubs.forEach((fn) => fn());
  }, [isAdmin]);

  const loginWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const logAdminAction = useCallback(async (
    action: string,
    entityType: string,
    summary: string,
    entityId?: string
  ) => {
    if (!user?.email) return;
    const logId = `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'auditLogs', logId), {
        actorEmail: user.email,
        action: action.slice(0, 80),
        entityType: entityType.slice(0, 80),
        entityId: (entityId || '').slice(0, 128),
        summary: summary.slice(0, 400),
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Audit log skipped:', err);
    }
  }, [user]);

  const seedStarterCatalog = useCallback(async () => {
    if (!isAdmin) return;
    const batch = writeBatch(db);

    batch.set(doc(db, 'websiteSettings', 'public'), DEFAULT_WEBSITE_SETTINGS, { merge: true });

    STARTER_DESTINATIONS.forEach(({ id, ...data }) => {
      batch.set(doc(db, 'destinations', id), data, { merge: true });
    });
    STARTER_PACKAGES.forEach(({ id, isDemo: _demo, ...data }) => {
      batch.set(doc(db, 'packages', id), data, { merge: true });
    });
    STARTER_UPCOMING_TOURS.forEach(({ id, isDemo: _demo, ...data }) => {
      batch.set(doc(db, 'upcomingTours', id), data, { merge: true });
    });
    STARTER_OFFERS.forEach(({ id, ...data }) => {
      batch.set(doc(db, 'offers', id), data, { merge: true });
    });
    STARTER_BLOGS.forEach(({ id, ...data }) => {
      batch.set(doc(db, 'blogs', id), data, { merge: true });
    });
    STARTER_FAQS.forEach(({ id, ...data }) => {
      batch.set(doc(db, 'faqs', id), data, { merge: true });
    });
    STARTER_GALLERY.forEach(({ id, ...data }) => {
      batch.set(doc(db, 'gallery', id), data, { merge: true });
    });
    STARTER_EMAIL_TEMPLATES.forEach(({ id, ...data }) => {
      batch.set(doc(db, 'emailTemplates', id), data, { merge: true });
    });

    try {
      await batch.commit();
      await logAdminAction('SEED_CATALOG', 'System', 'Imported starter destinations, packages, upcoming tours, blogs, FAQs, and templates');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'seedStarterCatalog');
    }
  }, [isAdmin, logAdminAction]);

  const usingStarterCatalog =
    dbPackages !== null && dbPackages.length === 0 && adminAllPackages.length === 0;

  const autoSeededRef = useRef(false);
  useEffect(() => {
    if (isAdmin && usingStarterCatalog && !autoSeededRef.current) {
      autoSeededRef.current = true;
      seedStarterCatalog().catch((err) => console.warn('Auto-seed skipped:', err));
    }
  }, [isAdmin, usingStarterCatalog, seedStarterCatalog]);

  const destinations =
    dbDestinations && dbDestinations.length > 0 ? dbDestinations : STARTER_DESTINATIONS;
  const packages =
    dbPackages && dbPackages.length > 0 ? dbPackages : STARTER_PACKAGES;
  const upcomingTours =
    dbUpcoming && dbUpcoming.length > 0 ? dbUpcoming : STARTER_UPCOMING_TOURS;
  const blogs =
    dbBlogs && dbBlogs.length > 0 ? dbBlogs : STARTER_BLOGS;
  const offers =
    dbOffers && dbOffers.length > 0 ? dbOffers : STARTER_OFFERS;
  const faqs =
    dbFaqs && dbFaqs.length > 0 ? dbFaqs : STARTER_FAQS;
  const gallery =
    dbGallery && dbGallery.length > 0 ? dbGallery : STARTER_GALLERY;

  return (
    <TravelContext.Provider
      value={{
        user,
        authLoading,
        isAdmin,
        adminRole,
        loginWithGoogle,
        logout,
        settings,
        destinations,
        allDestinations: adminAllDestinations.length > 0 ? adminAllDestinations : STARTER_DESTINATIONS,
        packages,
        allPackages: adminAllPackages.length > 0 ? adminAllPackages : STARTER_PACKAGES,
        upcomingTours,
        allUpcomingTours: adminAllUpcoming.length > 0 ? adminAllUpcoming : STARTER_UPCOMING_TOURS,
        blogs,
        allBlogs: adminAllBlogs.length > 0 ? adminAllBlogs : STARTER_BLOGS,
        offers,
        allOffers: adminAllOffers.length > 0 ? adminAllOffers : STARTER_OFFERS,
        faqs,
        allFaqs: adminAllFaqs.length > 0 ? adminAllFaqs : STARTER_FAQS,
        gallery,
        allGallery: adminAllGallery.length > 0 ? adminAllGallery : STARTER_GALLERY,
        reviews,
        allReviews,
        bookings,
        enquiries,
        myBookings,
        myEnquiries,
        customers,
        adminUsers,
        emailTemplates,
        auditLogs,
        usingStarterCatalog,
        seedStarterCatalog,
        logAdminAction,
      }}
    >
      {children}
    </TravelContext.Provider>
  );
};

export function useTravel() {
  const ctx = useContext(TravelContext);
  if (!ctx) throw new Error('useTravel must be used inside TravelProvider');
  return ctx;
}
