import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import {
  AdminNotification,
  Appointment,
  BlockedDate,
  BookingStatus,
  Category,
  Customer,
  CustomerReview,
  DisabledSlot,
  GalleryImage,
  NavSection,
  Offer,
  PaymentRecord,
  ReviewStatus,
  SalonSettings,
  Service,
  ToastMessage,
  WebsiteContent,
} from './types/salon';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_BLOCKED_DATES,
  INITIAL_CATEGORIES,
  INITIAL_CUSTOMERS,
  INITIAL_DISABLED_SLOTS,
  INITIAL_GALLERY,
  INITIAL_NOTIFICATIONS,
  INITIAL_OFFERS,
  INITIAL_PAYMENTS,
  INITIAL_REVIEWS,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  INITIAL_WEBSITE_CONTENT,
} from './data/mockData';
import { LoginView } from './components/auth/LoginView';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { ToastContainer } from './components/ui/ToastContainer';
import { DashboardView } from './components/views/DashboardView';
import { ServicesView } from './components/views/ServicesView';
import { CategoriesView } from './components/views/CategoriesView';
import { OffersView } from './components/views/OffersView';
import { AppointmentsView } from './components/views/AppointmentsView';
import { TimeSlotsView } from './components/views/TimeSlotsView';
import { CustomersView } from './components/views/CustomersView';
import { PaymentsView } from './components/views/PaymentsView';
import { GalleryView } from './components/views/GalleryView';
import { ReviewsView } from './components/views/ReviewsView';
import { WebsiteContentView } from './components/views/WebsiteContentView';
import { NotificationsView } from './components/views/NotificationsView';
import { SettingsView } from './components/views/SettingsView';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false);

  // Core Admin State
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [services, setServices] = useState<Service[]>(INITIAL_SERVICES);
  const [offers, setOffers] = useState<Offer[]>(INITIAL_OFFERS);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [payments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [gallery, setGallery] = useState<GalleryImage[]>(INITIAL_GALLERY);
  const [reviews, setReviews] = useState<CustomerReview[]>(INITIAL_REVIEWS);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>(INITIAL_BLOCKED_DATES);
  const [disabledSlots, setDisabledSlots] = useState<DisabledSlot[]>(INITIAL_DISABLED_SLOTS);
  const [websiteContent, setWebsiteContent] = useState<WebsiteContent>(INITIAL_WEBSITE_CONTENT);
  const [notifications, setNotifications] = useState<AdminNotification[]>(INITIAL_NOTIFICATIONS);
  const [settings, setSettings] = useState<SalonSettings>(INITIAL_SETTINGS);

  // Signals to trigger modal creation from Dashboard quick actions
  const [serviceCreateSignal, setServiceCreateSignal] = useState(0);
  const [offerCreateSignal, setOfferCreateSignal] = useState(0);
  const [galleryCreateSignal, setGalleryCreateSignal] = useState(0);

  // Toast State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, description }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync live data from MongoDB Atlas on login
  useEffect(() => {
    if (!isAuthenticated) return;

    const loadLiveData = async () => {
      try {
        const [srvData, offData, appData, galData, revData, setData, notifData, custData] =
          await Promise.all([
            api.getServices(),
            api.getOffers(),
            api.getAppointments(),
            api.getGallery(),
            api.getReviews(),
            api.getSettings(),
            api.getNotifications(),
            api.getCustomers(),
          ]);

        if (Array.isArray(srvData) && srvData.length > 0) {
          setServices(
            srvData.map((s: any) => ({
              ...s,
              id: s._id || s.id,
              categoryName: s.category || s.categoryName || 'Hair Care',
              durationMinutes:
                s.durationMinutes ||
                parseInt(String(s.duration || '60').replace(/\D/g, ''), 10) ||
                60,
              discountedPrice: s.discountedPrice ?? null,
              benefits: Array.isArray(s.benefits) ? s.benefits : [],
              steps: Array.isArray(s.steps) ? s.steps : [],
              faqs: Array.isArray(s.faqs) ? s.faqs : [],
              suitableFor: s.suitableFor || 'All clients',
              image: s.image || s.imageUrl || '',
              imageUrl: s.image || s.imageUrl || '',
              visible: s.visible !== undefined ? s.visible : true,
            }))
          );
        }

        if (Array.isArray(offData) && offData.length > 0) {
          setOffers(
            offData.map((o: any) => ({
              ...o,
              id: o._id || o.id,
              bannerImage: o.bannerImage || o.image || o.imageUrl || '',
              applicableServiceIds: Array.isArray(o.applicableServiceIds)
                ? o.applicableServiceIds
                : [],
              discountType: o.discountType || 'percentage',
              discountValue: Number(o.discountValue) || 15,
              originalPrice: Number(o.originalPrice) || 0,
              discountedPrice: Number(o.discountedPrice) || 0,
              startDate: o.startDate || new Date().toISOString().split('T')[0],
              expiryDate: o.expiryDate || '2026-12-31',
              status: o.status || 'Active',
              isActive: o.isActive !== undefined ? o.isActive : true,
            }))
          );
        }

        if (Array.isArray(appData) && appData.length > 0) {
          setAppointments(
            appData.map((a: any) => ({
              ...a,
              id: a._id || a.id,
              bookingStatus: a.status || a.bookingStatus || 'Confirmed',
            }))
          );
        }

        if (Array.isArray(custData) && custData.length > 0) {
          setCustomers(
            custData.map((c: any, idx: number) => ({
              ...c,
              id: c._id || c.phone || `cust-${idx}`,
            }))
          );
        }

        if (Array.isArray(galData) && galData.length > 0) {
          setGallery(
            galData.map((g: any) => ({
              ...g,
              id: g._id || g.id,
              description: g.description || g.caption || 'Studio portfolio showcase.',
              imageUrl: g.imageUrl || g.image || '',
              visible: g.visible !== undefined ? g.visible : true,
              uploadedAt: g.uploadedAt || new Date().toISOString().split('T')[0],
            }))
          );
        }

        if (Array.isArray(revData) && revData.length > 0) {
          setReviews(
            revData.map((r: any) => ({
              ...r,
              id: r._id || r.id,
              status: r.isApproved ? 'Approved' : 'Pending',
            }))
          );
        }

        if (Array.isArray(notifData) && notifData.length > 0) {
          setNotifications(
            notifData.map((n: any) => ({
              ...n,
              id: n._id || n.id,
              read: n.isRead ?? false,
            }))
          );
        }

        if (setData && !setData.message) {
          setWebsiteContent((prev: any) => ({
            ...prev,
            ...(setData.bannerTitle ? { heroTitle: setData.bannerTitle, bannerTitle: setData.bannerTitle } : {}),
            ...(setData.bannerSubtitle ? { heroSubtitle: setData.bannerSubtitle, bannerSubtitle: setData.bannerSubtitle } : {}),
            ...(setData.bannerImage ? { heroImage: setData.bannerImage, bannerImage: setData.bannerImage } : {}),
            ...(setData.aboutText ? { aboutDescription: setData.aboutText, aboutText: setData.aboutText } : {}),
            ...(setData.phone ? { phone: setData.phone } : {}),
            ...(setData.whatsappNumber ? { whatsapp: setData.whatsappNumber, whatsappNumber: setData.whatsappNumber } : {}),
            ...(setData.email ? { email: setData.email } : {}),
            ...(setData.address ? { address: setData.address } : {}),
          }));
          if (setData.maxCustomersPerSlot) {
            setSettings((prev) => ({
              ...prev,
              maxCapacityPerSlot: setData.maxCustomersPerSlot,
            }));
          }
        }
      } catch (err) {
        console.error('Failed to sync with backend:', err);
      }
    };

    loadLiveData();
  }, [isAuthenticated]);

  // Auth Handlers
  const handleLogin = (email: string) => {
    setSettings((prev) => ({ ...prev, adminEmail: email }));
    setIsAuthenticated(true);
    setActiveSection('dashboard');
    setIsLoadingDashboard(true);
    setTimeout(() => setIsLoadingDashboard(false), 320);
    pushToast('success', 'Welcome back to Atelier Velour', `Signed in as ${email}`);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setMobileMenuOpen(false);
    pushToast('info', 'Signed out', 'Your admin session has been closed.');
  };

  // Dashboard Quick Actions
  const handleQuickAction = (action: 'add-service' | 'create-offer' | 'add-gallery') => {
    if (action === 'add-service') {
      setActiveSection('services');
      setServiceCreateSignal((n) => n + 1);
    } else if (action === 'create-offer') {
      setActiveSection('offers');
      setOfferCreateSignal((n) => n + 1);
    } else if (action === 'add-gallery') {
      setActiveSection('gallery');
      setGalleryCreateSignal((n) => n + 1);
    }
  };

  // Category CRUD
  const handleSaveCategory = (cat: Category, isNew: boolean) => {
    if (isNew) {
      setCategories((prev) => [...prev, cat]);
      pushToast('success', 'Category created', `${cat.name} is now available in the catalog.`);
    } else {
      setCategories((prev) => prev.map((c) => (c.id === cat.id ? cat : c)));
      setServices((prev) =>
        prev.map((s) => (s.categoryId === cat.id ? { ...s, categoryName: cat.name } : s))
      );
      pushToast('success', 'Category updated', `${cat.name} details saved.`);
    }
  };

  const handleDeleteCategory = (id: string) => {
    const target = categories.find((c) => c.id === id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
    pushToast('info', 'Category deleted', target ? `${target.name} removed.` : undefined);
  };

  // Service CRUD (Persists uploaded images & details to MongoDB)
  const handleSaveService = async (srv: Service, isNew: boolean) => {
    try {
      const uploadedImage =
        srv.image ||
        (srv as any).imageUrl ||
        'https://images.unsplash.com/photo-1560066984-138dadb4c035';

      const payload = {
        name: srv.name,
        category: srv.categoryName || 'Hair Care',
        price: Number(srv.price),
        duration: `${(srv as any).durationMinutes || 60} mins`,
        description: srv.description,
        benefits: Array.isArray(srv.benefits) ? srv.benefits : [],
        image: uploadedImage,
        visible: srv.visible !== undefined ? srv.visible : true,
      };

      if (isNew) {
        const saved = await api.addService(payload);
        if (saved?.message && !saved?._id) {
          throw new Error(saved.message);
        }
        const formatted: Service = {
          ...srv,
          ...saved,
          id: saved._id || srv.id,
          categoryName: saved.category || srv.categoryName,
          image: saved.image || uploadedImage,
        };
        setServices((prev) => [formatted, ...prev]);
        pushToast('success', 'Service saved to MongoDB', `${srv.name} added to the catalog.`);
      } else {
        const updated = await api.updateService(srv.id, payload);
        if (updated?.message && !updated?._id) {
          throw new Error(updated.message);
        }
        setServices((prev) =>
          prev.map((s) =>
            s.id === srv.id
              ? {
                  ...srv,
                  ...updated,
                  id: srv.id,
                  categoryName: updated.category || srv.categoryName,
                  image: updated.image || uploadedImage,
                }
              : s
          )
        );
        pushToast('success', 'Service updated', `${srv.name} changes saved.`);
      }
    } catch (err: any) {
      console.error('Save service error:', err);
      pushToast('error', 'Database error', err?.message || 'Could not save service to backend.');
    }
  };

  const handleDeleteService = async (id: string) => {
    try {
      const target = services.find((s) => s.id === id);
      await api.deleteService(id);
      setServices((prev) => prev.filter((s) => s.id !== id));
      pushToast('info', 'Service deleted', target ? `${target.name} removed.` : undefined);
    } catch (err) {
      pushToast('error', 'Delete failed', 'Could not remove service from database.');
    }
  };

  const handleToggleServiceVisibility = async (id: string) => {
    const target = services.find((s) => s.id === id);
    if (!target) return;
    const nextVis = !target.visible;

    try {
      await api.updateService(id, { visible: nextVis });
    } catch (err) {
      console.error(err);
    }

    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, visible: nextVis } : s))
    );
    pushToast(
      'info',
      nextVis ? 'Service visible on website' : 'Service hidden from website',
      target.name
    );
  };

  // Offers CRUD (Persists to MongoDB)
  const handleSaveOffer = async (offer: Offer, isNew: boolean) => {
    try {
      const uploadedImage = offer.bannerImage || (offer as any).image || (offer as any).imageUrl || '';
      const matchedServices = services.filter((s) =>
        offer.applicableServiceIds.includes(s.id)
      );
      const primaryService = matchedServices[0];

      const discountLabel =
        offer.discountType === 'percentage'
          ? `${offer.discountValue}% OFF`
          : `₹${offer.discountValue} OFF`;

      const payload = {
        ...offer,
        bannerImage: uploadedImage,
        image: uploadedImage,
        imageUrl: uploadedImage,
        offerType: matchedServices.length > 1 ? 'Combo Package' : 'Special Discount',
        type: matchedServices.length > 1 ? 'Combo Package' : 'Special Discount',
        discountLabel,
        discountText: discountLabel,
        includedServiceName:
          matchedServices.map((s) => s.name).join(', ') || 'Signature Studio Ritual',
        includedServiceSlug:
          (primaryService as any)?.slug ||
          (primaryService?.name || 'precision-haircut-styling')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-'),
      };

      if (isNew) {
        const saved = await api.addOffer(payload);
        if (saved?.message && !saved?._id) {
          throw new Error(saved.message);
        }
        setOffers((prev) => [
          { ...offer, ...saved, id: saved._id || offer.id, bannerImage: uploadedImage },
          ...prev,
        ]);
        pushToast('success', 'Offer saved to MongoDB', `${offer.title} added.`);
      } else {
        const res = await fetch(`https://parlour-backend-a2c7.onrender.com/api/content/offers/${offer.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const updated = res.ok ? await res.json() : payload;
        setOffers((prev) =>
          prev.map((o) =>
            o.id === offer.id
              ? { ...offer, ...updated, id: offer.id, bannerImage: uploadedImage }
              : o
          )
        );
        pushToast('success', 'Offer updated', `${offer.title} saved.`);
      }
    } catch (err: any) {
      console.error('Save offer error:', err);
      pushToast('error', 'Database error', err?.message || 'Could not save offer.');
    }
  };

  const handleDeleteOffer = async (id: string) => {
    try {
      const target = offers.find((o) => o.id === id);
      await api.deleteOffer(id);
      setOffers((prev) => prev.filter((o) => o.id !== id));
      pushToast('info', 'Offer removed', target?.title);
    } catch (err) {
      pushToast('error', 'Delete failed', 'Could not delete offer.');
    }
  };

  const handleToggleOfferActive = async (id: string) => {
    const target = offers.find((o) => o.id === id);
    if (!target) return;
    const next = !target.isActive;

    try {
      await fetch(`https://parlour-backend-a2c7.onrender.com/api/content/offers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: next, status: next ? 'Active' : 'Expired' }),
      });
    } catch (err) {
      console.error('Failed to sync offer status:', err);
    }

    setOffers((prev) =>
      prev.map((o) => (o.id === id ? { ...o, isActive: next } : o))
    );
    pushToast('info', next ? 'Offer activated' : 'Offer paused', target.title);
  };

  // Appointment Actions (Persists to MongoDB)
  const handleUpdateAppointmentStatus = async (id: string, status: BookingStatus) => {
    try {
      await api.updateAppointmentStatus(
        id,
        status,
        status === 'Completed' ? 'Fully Paid' : undefined
      );
      setAppointments((prev) =>
        prev.map((a) => {
          if (a.id !== id) return a;
          return {
            ...a,
            bookingStatus: status,
            paymentStatus: status === 'Completed' ? 'Paid' : a.paymentStatus,
            remainingBalance: status === 'Completed' ? 0 : a.remainingBalance,
          };
        })
      );
      pushToast('success', `Appointment ${status.toLowerCase()}`, `Booking ${id} updated.`);
    } catch (err) {
      pushToast('error', 'Update failed', 'Could not update appointment status.');
    }
  };

  const handleRescheduleAppointment = (id: string, newDate: string, newTimeSlot: string) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, date: newDate, timeSlot: newTimeSlot, bookingStatus: 'Confirmed' }
          : a
      )
    );
    pushToast('success', 'Appointment rescheduled', `${id} moved to ${newDate} at ${newTimeSlot}.`);
  };

  // Time Slots & Blocked Dates
  const handleToggleSlotDisabled = (date: string, timeSlot: string) => {
    const exists = disabledSlots.some((d) => d.date === date && d.timeSlot === timeSlot);
    if (exists) {
      setDisabledSlots((prev) =>
        prev.filter((d) => !(d.date === date && d.timeSlot === timeSlot))
      );
      pushToast('success', 'Time slot enabled', `${timeSlot} on ${date} is now bookable.`);
    } else {
      setDisabledSlots((prev) => [...prev, { date, timeSlot, reason: 'Manually closed by admin' }]);
      pushToast('info', 'Time slot disabled', `${timeSlot} on ${date} closed.`);
    }
  };

  const handleAddBlockedDate = (blocked: BlockedDate) => {
    setBlockedDates((prev) => [...prev, blocked]);
    pushToast('info', 'Date blocked', `${blocked.date} closed for bookings.`);
  };

  const handleRemoveBlockedDate = (id: string) => {
    setBlockedDates((prev) => prev.filter((b) => b.id !== id));
    pushToast('success', 'Date unblocked', 'Bookings re-opened for this date.');
  };

  const handleUpdateSlotConfig = async (durationMinutes: number, maxCapacity: number) => {
    try {
      await api.updateSettings({ maxCustomersPerSlot: maxCapacity });
    } catch (err) {
      console.error(err);
    }

    setSettings((prev) => ({
      ...prev,
      slotDurationMinutes: durationMinutes,
      maxCapacityPerSlot: maxCapacity,
    }));
    pushToast(
      'success',
      'Slot rules updated',
      `${durationMinutes} min slots · Max ${maxCapacity} guests per window.`
    );
  };

  // Customers CRUD
  const handleSaveCustomer = (customer: Customer, isNew: boolean) => {
    if (isNew) {
      setCustomers((prev) => [customer, ...prev]);
      pushToast('success', 'Customer added', `${customer.name} created.`);
    } else {
      setCustomers((prev) => prev.map((c) => (c.id === customer.id ? customer : c)));
      pushToast('success', 'Customer updated', `${customer.name} details saved.`);
    }
  };

  // Gallery CRUD (Persists to MongoDB)
  const handleSaveGalleryImage = async (item: GalleryImage, isNew: boolean) => {
    try {
      const payload = {
        title: item.title,
        description: item.description,
        caption: item.description,
        imageUrl: item.imageUrl,
        image: item.imageUrl,
        category: item.category,
        visible: item.visible,
        uploadedAt: item.uploadedAt,
      };

      if (isNew) {
        const saved = await api.addGalleryItem(payload);
        if (saved?.message && !saved?._id) {
          throw new Error(saved.message);
        }
        setGallery((prev) => [
          { ...item, ...saved, id: saved._id || item.id },
          ...prev,
        ]);
        pushToast('success', 'Image saved to MongoDB', `${item.title} added to gallery.`);
      } else {
        const res = await fetch(`https://parlour-backend-a2c7.onrender.com/api/content/gallery/${item.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const updated = res.ok ? await res.json() : item;
        setGallery((prev) =>
          prev.map((g) => (g.id === item.id ? { ...item, ...updated, id: item.id } : g))
        );
        pushToast('success', 'Gallery item updated', item.title);
      }
    } catch (err: any) {
      pushToast('error', 'Upload failed', err?.message || 'Could not save gallery item.');
    }
  };

  const handleDeleteGalleryImage = async (id: string) => {
    try {
      const target = gallery.find((g) => g.id === id);
      await api.deleteGalleryItem(id);
      setGallery((prev) => prev.filter((g) => g.id !== id));
      pushToast('info', 'Image deleted', target?.title);
    } catch (err) {
      pushToast('error', 'Delete failed', 'Could not delete image.');
    }
  };

  const handleToggleGalleryVisibility = async (id: string) => {
    const target = gallery.find((g) => g.id === id);
    if (!target) return;
    const next = !target.visible;

    try {
      await fetch(`https://parlour-backend-a2c7.onrender.com/api/content/gallery/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visible: next }),
      });
    } catch (err) {
      console.error('Failed to sync gallery visibility:', err);
    }

    setGallery((prev) =>
      prev.map((g) => (g.id === id ? { ...g, visible: next } : g))
    );
    pushToast('info', next ? 'Image published' : 'Image hidden', target.title);
  };

  // Reviews Moderation (Persists to MongoDB)
  const handleUpdateReviewStatus = async (id: string, status: ReviewStatus) => {
    try {
      await api.toggleReviewApproval(id, status === 'Approved');
    } catch (err) {
      console.error(err);
    }

    setReviews((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status, featuredOnSite: status === 'Approved' ? r.featuredOnSite : false }
          : r
      )
    );
    pushToast('success', `Review marked as ${status}`);
  };

  const handleToggleReviewFeatured = (id: string) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, featuredOnSite: !r.featuredOnSite } : r))
    );
    pushToast('info', 'Website testimonial visibility updated');
  };

  // Website Content CMS (Persists to MongoDB)
  const handleSaveWebsiteContent = async (updated: WebsiteContent) => {
    try {
      const data: any = updated;
      await api.updateSettings({
        bannerTitle: data.heroTitle || data.bannerTitle,
        bannerSubtitle: data.heroSubtitle || data.bannerSubtitle,
        bannerImage: data.heroImage || data.bannerImage,
        aboutText: data.aboutDescription || data.aboutText,
        phone: data.phone,
        whatsappNumber: data.whatsapp || data.whatsappNumber,
        email: data.email,
        address: data.address,
      });
      setWebsiteContent(updated);
      pushToast('success', 'Website content published', 'Hero, about, and contact info synced.');
    } catch (err) {
      pushToast('error', 'Sync failed', 'Could not save website content.');
    }
  };

  // Notifications
  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    pushToast('info', 'All notifications marked as read');
  };

  const handleDeleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Settings (Persists to MongoDB)
  const handleSaveSettings = async (updated: SalonSettings) => {
    try {
      await api.updateSettings({
        maxCustomersPerSlot: updated.maxCapacityPerSlot,
      });
    } catch (err) {
      console.error(err);
    }
    setSettings(updated);
    pushToast('success', 'Studio settings saved');
  };

  if (!isAuthenticated) {
    return (
      <>
        <LoginView onLogin={handleLogin} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const unreadNotifications = notifications.filter((n) => !n.read).length;
  const pendingAppointments = appointments.filter((a) => a.bookingStatus === 'Pending').length;

  return (
    <div className="min-h-screen bg-[#FAF7F4] text-[#2B1D17] flex">
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        unreadNotifications={unreadNotifications}
        pendingAppointments={pendingAppointments}
        parlourName={settings.parlourName}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={setActiveSection}
          onLogout={handleLogout}
          settings={settings}
          notifications={notifications}
          onMarkNotificationRead={handleMarkNotificationRead}
          services={services}
          appointments={appointments}
          customers={customers}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-360 w-full mx-auto">
          {isLoadingDashboard ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-10 w-64 bg-[#EFE7DF] rounded-lg" />
              <div className="h-28 bg-white border border-[#E5DCD2] rounded-xl" />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="h-72 bg-white border border-[#E5DCD2] rounded-xl" />
                <div className="h-72 bg-white border border-[#E5DCD2] rounded-xl" />
              </div>
            </div>
          ) : (
            <>
              {activeSection === 'dashboard' && (
                <DashboardView
                  appointments={appointments}
                  customers={customers}
                  payments={payments}
                  currencySymbol={settings.currencySymbol}
                  onNavigate={setActiveSection}
                  onQuickAction={handleQuickAction}
                  onConfirmAppointment={(id) => handleUpdateAppointmentStatus(id, 'Confirmed')}
                />
              )}

              {activeSection === 'services' && (
                <ServicesView
                  services={services}
                  categories={categories}
                  currencySymbol={settings.currencySymbol}
                  openCreateSignal={serviceCreateSignal}
                  onSaveService={handleSaveService}
                  onDeleteService={handleDeleteService}
                  onToggleVisibility={handleToggleServiceVisibility}
                />
              )}

              {activeSection === 'categories' && (
                <CategoriesView
                  categories={categories}
                  services={services}
                  onSaveCategory={handleSaveCategory}
                  onDeleteCategory={handleDeleteCategory}
                />
              )}

              {activeSection === 'offers' && (
                <OffersView
                  offers={offers}
                  services={services}
                  currencySymbol={settings.currencySymbol}
                  openCreateSignal={offerCreateSignal}
                  onSaveOffer={handleSaveOffer}
                  onDeleteOffer={handleDeleteOffer}
                  onToggleOfferActive={handleToggleOfferActive}
                />
              )}

              {activeSection === 'appointments' && (
                <AppointmentsView
                  appointments={appointments}
                  services={services}
                  currencySymbol={settings.currencySymbol}
                  maxCapacityPerSlot={settings.maxCapacityPerSlot}
                  onUpdateStatus={handleUpdateAppointmentStatus}
                  onReschedule={handleRescheduleAppointment}
                />
              )}

              {activeSection === 'timeslots' && (
                <TimeSlotsView
                  appointments={appointments}
                  blockedDates={blockedDates}
                  disabledSlots={disabledSlots}
                  settings={settings}
                  onToggleSlotDisabled={handleToggleSlotDisabled}
                  onAddBlockedDate={handleAddBlockedDate}
                  onRemoveBlockedDate={handleRemoveBlockedDate}
                  onUpdateSlotConfig={handleUpdateSlotConfig}
                />
              )}

              {activeSection === 'customers' && (
                <CustomersView
                  customers={customers}
                  appointments={appointments}
                  payments={payments}
                  currencySymbol={settings.currencySymbol}
                  onSaveCustomer={handleSaveCustomer}
                />
              )}

              {activeSection === 'payments' && (
                <PaymentsView
                  payments={payments}
                  currencySymbol={settings.currencySymbol}
                  onExportComplete={() =>
                    pushToast('success', 'Payment report exported', 'Downloaded CSV ledger.')
                  }
                />
              )}

              {activeSection === 'gallery' && (
                <GalleryView
                  gallery={gallery}
                  openCreateSignal={galleryCreateSignal}
                  onSaveImage={handleSaveGalleryImage}
                  onDeleteImage={handleDeleteGalleryImage}
                  onToggleVisibility={handleToggleGalleryVisibility}
                />
              )}

              {activeSection === 'reviews' && (
                <ReviewsView
                  reviews={reviews}
                  onUpdateReviewStatus={handleUpdateReviewStatus}
                  onToggleFeatured={handleToggleReviewFeatured}
                />
              )}

              {activeSection === 'content' && (
                <WebsiteContentView
                  content={websiteContent}
                  onSaveContent={handleSaveWebsiteContent}
                />
              )}

              {activeSection === 'notifications' && (
                <NotificationsView
                  notifications={notifications}
                  onMarkRead={handleMarkNotificationRead}
                  onMarkAllRead={handleMarkAllNotificationsRead}
                  onDeleteNotification={handleDeleteNotification}
                  onNavigate={setActiveSection}
                />
              )}

              {activeSection === 'settings' && (
                <SettingsView
                  settings={settings}
                  onSaveSettings={handleSaveSettings}
                  onPasswordChanged={() =>
                    pushToast('success', 'Password updated', 'Your admin password has been updated.')
                  }
                />
              )}
            </>
          )}
        </main>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}