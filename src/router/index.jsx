import { createBrowserRouter } from 'react-router'
import AdminLayout from '../components/admin/AdminLayout.jsx'
import { GuestOnly, RedirectAdmin, RequireAdmin, RequireAuth } from '../components/auth/RouteGuards.jsx'
import AdminBookingsPage from '../pages/admin/AdminBookingsPage.jsx'
import AdminDashboardRoute from '../pages/admin/AdminDashboardRoute.jsx'
import AdminEventFormPage from '../pages/admin/AdminEventFormPage.jsx'
import AdminEventsPage from '../pages/admin/AdminEventsPage.jsx'
import AdminScanPage from '../pages/admin/AdminScanPage.jsx'
import AboutPage from '../pages/AboutPage.jsx'
import HelpPage from '../pages/HelpPage.jsx'
import { PrivacyPage, TermsPage } from '../pages/LegalPages.jsx'
import BookingConfirmationPage from '../pages/BookingConfirmationPage.jsx'
import CategoriesPage from '../pages/CategoriesPage.jsx'
import RootLayout from '../components/layout/RootLayout.jsx'
import EventDetailsPage from '../pages/EventDetailsPage.jsx'
import EventsPage from '../pages/EventsPage.jsx'
import HomePage from '../pages/HomePage.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import MyBookingsPage from '../pages/MyBookingsPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import ProfilePage from '../pages/ProfilePage.jsx'
import RegisterPage from '../pages/RegisterPage.jsx'
import ReservationReviewPage from '../pages/ReservationReviewPage.jsx'
import SeatSelectionPage from '../pages/SeatSelectionPage.jsx'

export const router = createBrowserRouter([
  {
    element: <GuestOnly />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
  {
    path: '/admin',
    element: <RequireAdmin />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboardRoute /> },
          { path: 'events', element: <AdminEventsPage /> },
          { path: 'events/new', element: <AdminEventFormPage /> },
          { path: 'events/:eventId/edit', element: <AdminEventFormPage /> },
          { path: 'bookings', element: <AdminBookingsPage /> },
          { path: 'scan', element: <AdminScanPage /> },
        ],
      },
    ],
  },
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'events', element: <EventsPage /> },
      { path: 'events/:eventId', element: <EventDetailsPage /> },
      { path: 'categories', element: <CategoriesPage /> },
      { path: 'categories/:category', element: <CategoriesPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'help', element: <HelpPage /> },
      { path: 'terms', element: <TermsPage /> },
      { path: 'privacy', element: <PrivacyPage /> },
      {
        element: <RequireAuth />,
        children: [
          {
            path: 'events/:eventId/book',
            element: (
              <RedirectAdmin to="/admin/events">
                <SeatSelectionPage />
              </RedirectAdmin>
            ),
          },
          {
            path: 'events/:eventId/book/review',
            element: (
              <RedirectAdmin to="/admin/events">
                <ReservationReviewPage />
              </RedirectAdmin>
            ),
          },
          {
            path: 'bookings',
            element: (
              <RedirectAdmin to="/admin/bookings">
                <MyBookingsPage />
              </RedirectAdmin>
            ),
          },
          { path: 'bookings/:bookingId', element: <BookingConfirmationPage /> },
          { path: 'profile', element: <ProfilePage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
