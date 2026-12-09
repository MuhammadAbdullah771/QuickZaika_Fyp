import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { StorefrontLayout } from '@/components/layout/StorefrontLayout'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { PageLoader } from '@/components/ui/PageLoader'
import { CONSOLE_PATH } from '@/features/auth/session'
import { PartnerLayout } from '@/features/restaurant/PartnerLayout'
import { AdminLayout } from '@/features/admin/AdminLayout'

const HomePage = lazy(() => import('@/features/storefront/HomePage'))
const RestaurantsPage = lazy(() => import('@/features/storefront/RestaurantsPage'))
const RestaurantPage = lazy(() => import('@/features/storefront/RestaurantPage'))
const ShopsPage = lazy(() => import('@/features/storefront/ShopsPage'))
const PartnerAds = lazy(() => import('@/features/restaurant/AdsPage'))
const AdminAds = lazy(() => import('@/features/admin/AdminAdsPage'))
const CheckoutPage = lazy(() => import('@/features/checkout/CheckoutPage'))
const OrdersPage = lazy(() => import('@/features/orders/OrdersPage'))
const OrderTrackingPage = lazy(() => import('@/features/orders/OrderTrackingPage'))
const AccountPage = lazy(() => import('@/features/account/AccountPage'))
const LoginPage = lazy(() => import('@/features/auth/AuthPages').then((m) => ({ default: m.LoginPage })))
const RegisterPage = lazy(() => import('@/features/auth/AuthPages').then((m) => ({ default: m.RegisterPage })))
const ForgotPasswordPage = lazy(() => import('@/features/auth/AuthPages').then((m) => ({ default: m.ForgotPasswordPage })))
const ResetPasswordPage = lazy(() => import('@/features/auth/AuthPages').then((m) => ({ default: m.ResetPasswordPage })))
const VerifyEmailPage = lazy(() => import('@/features/auth/AuthPages').then((m) => ({ default: m.VerifyEmailPage })))
const PartnerLoginPage = lazy(() => import('@/features/auth/AuthPages').then((m) => ({ default: m.PartnerLoginPage })))
const PartnerRegisterPage = lazy(() => import('@/features/auth/AuthPages').then((m) => ({ default: m.PartnerRegisterPage })))
const AdminLoginPage = lazy(() => import('@/features/auth/AuthPages').then((m) => ({ default: m.AdminLoginPage })))
const ConsoleLoginPage = lazy(() => import('@/features/auth/AuthPages').then((m) => ({ default: m.ConsoleLoginPage })))
const PartnerDashboard = lazy(() => import('@/features/restaurant/DashboardPage'))
const PartnerOrders = lazy(() => import('@/features/restaurant/OrdersBoardPage'))
const PartnerMenu = lazy(() => import('@/features/restaurant/MenuPage'))
const PartnerHours = lazy(() => import('@/features/restaurant/HoursPage'))
const PartnerWallet = lazy(() => import('@/features/restaurant/WalletPage'))
const PartnerReviews = lazy(() => import('@/features/restaurant/ReviewsPage'))
const PartnerSettings = lazy(() => import('@/features/restaurant/SettingsPage'))
const AdminDashboard = lazy(() => import('@/features/admin/AdminDashboardPage'))
const AdminOrders = lazy(() => import('@/features/admin/AdminOrdersPage'))
const AdminDispatch = lazy(() => import('@/features/admin/DispatchPage'))
const AdminRestaurants = lazy(() => import('@/features/admin/AdminRestaurantsPage'))
const AdminRiders = lazy(() => import('@/features/admin/AdminRidersPage'))
const AdminCustomers = lazy(() => import('@/features/admin/AdminCustomersPage'))
const AdminPayments = lazy(() => import('@/features/admin/AdminPaymentsPage'))
const AdminCoupons = lazy(() => import('@/features/admin/AdminCouponsPage'))
const AdminSupport = lazy(() => import('@/features/admin/AdminSupportPage'))
const AdminReports = lazy(() => import('@/features/admin/AdminReportsPage'))
const AdminSettings = lazy(() => import('@/features/admin/AdminSettingsPage'))
const AdminFeedback = lazy(() => import('@/features/admin/AdminFeedbackPage'))
const PartnerLandingPage = lazy(() => import('@/features/join/JoinPages').then((m) => ({ default: m.PartnerLandingPage })))
const RiderLandingPage = lazy(() => import('@/features/join/JoinPages').then((m) => ({ default: m.RiderLandingPage })))
const NotFoundPage = lazy(() => import('@/features/NotFoundPage'))

const page = (node: ReactNode) => (
  <Suspense fallback={<PageLoader />}>{node}</Suspense>
)

export const router = createBrowserRouter([
  // Each role signs in on its own page. The super admin console path is unlisted (VITE_CONSOLE_PATH).
  { path: '/restaurant/login', element: page(<PartnerLoginPage />) },
  { path: '/restaurant/register', element: page(<PartnerRegisterPage />) },
  { path: '/admin/login', element: page(<AdminLoginPage />) },
  { path: `${CONSOLE_PATH}/login`, element: page(<ConsoleLoginPage />) },
  {
    path: '/',
    element: <StorefrontLayout />,
    children: [
      { index: true, element: page(<HomePage />) },
      { path: 'restaurants', element: page(<RestaurantsPage />) },
      { path: 'shops', element: page(<ShopsPage />) },
      { path: 'r/:slug', element: page(<RestaurantPage />) },
      { path: 'checkout', element: page(<RequireAuth><CheckoutPage /></RequireAuth>) },
      { path: 'orders', element: page(<RequireAuth><OrdersPage /></RequireAuth>) },
      { path: 'orders/:number', element: page(<RequireAuth><OrderTrackingPage /></RequireAuth>) },
      { path: 'account', element: page(<RequireAuth><AccountPage /></RequireAuth>) },
      { path: 'login', element: page(<LoginPage />) },
      { path: 'register', element: page(<RegisterPage />) },
      { path: 'forgot-password', element: page(<ForgotPasswordPage />) },
      { path: 'reset-password', element: page(<ResetPasswordPage />) },
      { path: 'verify-email', element: page(<VerifyEmailPage />) },
      { path: 'partner', element: page(<PartnerLandingPage />) },
      { path: 'rider', element: page(<RiderLandingPage />) },
      { path: '*', element: page(<NotFoundPage />) },
    ],
  },
  {
    path: '/restaurant',
    element: (
      <RequireAuth roles={['restaurant']} portal="restaurant">
        <PartnerLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: page(<PartnerDashboard />) },
      { path: 'orders', element: page(<PartnerOrders />) },
      { path: 'menu', element: page(<PartnerMenu />) },
      { path: 'hours', element: page(<PartnerHours />) },
      { path: 'wallet', element: page(<PartnerWallet />) },
      { path: 'ads', element: page(<PartnerAds />) },
      { path: 'reviews', element: page(<PartnerReviews />) },
      { path: 'settings', element: page(<PartnerSettings />) },
    ],
  },
  {
    path: '/admin',
    element: (
      <RequireAuth roles={['admin', 'super_admin']} portal="admin">
        <AdminLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: page(<AdminDashboard />) },
      { path: 'orders', element: page(<AdminOrders />) },
      { path: 'dispatch', element: page(<AdminDispatch />) },
      { path: 'restaurants', element: page(<AdminRestaurants />) },
      { path: 'riders', element: page(<AdminRiders />) },
      { path: 'feedback', element: page(<AdminFeedback />) },
      { path: 'customers', element: page(<AdminCustomers />) },
      { path: 'payments', element: page(<AdminPayments />) },
      { path: 'coupons', element: page(<AdminCoupons />) },
      { path: 'ads', element: page(<AdminAds />) },
      { path: 'support', element: page(<AdminSupport />) },
      { path: 'reports', element: page(<AdminReports />) },
      { path: 'settings', element: page(<AdminSettings />) },
    ],
  },
])
