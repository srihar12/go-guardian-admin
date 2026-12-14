const API_BASE_URL = 'https://parlour-backend-a2c7.onrender.com/api';

export const api = {
  // Dashboard
  getDashboardStats: () => fetch(`${API_BASE_URL}/admin/dashboard-stats`).then(res => res.json()),

  // Services
  getServices: () => fetch(`${API_BASE_URL}/content/services`).then(res => res.json()),
  addService: (data: any) =>
    fetch(`${API_BASE_URL}/content/services`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(res => res.json()),
  updateService: (id: string, data: any) =>
    fetch(`${API_BASE_URL}/content/services/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(res => res.json()),
  deleteService: (id: string) =>
    fetch(`${API_BASE_URL}/content/services/${id}`, { method: 'DELETE' }).then(res => res.json()),

  // Appointments
  getAppointments: () => fetch(`${API_BASE_URL}/appointments`).then(res => res.json()),
  updateAppointmentStatus: (id: string, status: string, paymentStatus?: string) =>
    fetch(`${API_BASE_URL}/appointments/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, paymentStatus }),
    }).then(res => res.json()),

  // Offers
  getOffers: () => fetch(`${API_BASE_URL}/content/offers`).then(res => res.json()),
  addOffer: (data: any) =>
    fetch(`${API_BASE_URL}/content/offers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(res => res.json()),
  deleteOffer: (id: string) =>
    fetch(`${API_BASE_URL}/content/offers/${id}`, { method: 'DELETE' }).then(res => res.json()),

  // Gallery
  getGallery: () => fetch(`${API_BASE_URL}/content/gallery`).then(res => res.json()),
  addGalleryItem: (data: any) =>
    fetch(`${API_BASE_URL}/content/gallery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(res => res.json()),
  deleteGalleryItem: (id: string) =>
    fetch(`${API_BASE_URL}/content/gallery/${id}`, { method: 'DELETE' }).then(res => res.json()),

  // Reviews
  getReviews: () => fetch(`${API_BASE_URL}/content/reviews`).then(res => res.json()),
  toggleReviewApproval: (id: string, isApproved: boolean) =>
    fetch(`${API_BASE_URL}/content/reviews/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isApproved }),
    }).then(res => res.json()),

  // Customers & Notifications
  getCustomers: () => fetch(`${API_BASE_URL}/admin/customers`).then(res => res.json()),
  getNotifications: () => fetch(`${API_BASE_URL}/admin/notifications`).then(res => res.json()),

  // Settings & Website Content
  getSettings: () => fetch(`${API_BASE_URL}/content/settings`).then(res => res.json()),
  updateSettings: (data: any) =>
    fetch(`${API_BASE_URL}/content/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(res => res.json()),
};