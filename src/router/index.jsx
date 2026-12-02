import { createBrowserRouter } from 'react-router'
import { GuestOnly, RequireAuth } from '../components/auth/RouteGuards.jsx'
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
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'events', element: <EventsPage /> },
      { path: 'events/:eventId', element: <EventDetailsPage /> },
      { path: 'categories', element: <CategoriesPage /> },
      { path: 'categories/:category', element: <CategoriesPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: 'events/:eventId/book', element: <SeatSelectionPage /> },
          { path: 'events/:eventId/book/review', element: <ReservationReviewPage /> },
          { path: 'bookings', element: <MyBookingsPage /> },
          { path: 'bookings/:bookingId', element: <BookingConfirmationPage /> },
          { path: 'profile', element: <ProfilePage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
