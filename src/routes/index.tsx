import { createBrowserRouter, Navigate, useLocation } from 'react-router-dom';
import { lazyPage } from '../utils/lazyPage';
import { canModule, getLandingPath, moduleForPath, canAnyCertificate, isCitizen } from '../utils/permissions';
import { isSuperUser, getActiveGp } from '../utils/activeGp';
const SelectGramPanchayat = lazyPage(() => import('../pages/dashboard/SelectGramPanchayat'));
import PublicLayout from '../components/layout/PublicLayout';
import DashboardLayout from '../pages/dashboard/DashboardLayout';

// Public Pages
import Home from '../pages/public/Home';
const About = lazyPage(() => import('../pages/public/About'));
const Contact = lazyPage(() => import('../pages/public/Contact'));
const Villages = lazyPage(() => import('../pages/public/Villages'));
const VillageProfile = lazyPage(() => import('../pages/public/VillageProfile'));
import Login from '../pages/public/Login';
const Partners = lazyPage(() => import('../pages/public/Partners'));
const LegalPage = lazyPage(() => import('../pages/public/LegalPage'));
const PublicReportViewer = lazyPage(() => import('../pages/public/PublicReportViewer'));
const CertificateVerify = lazyPage(() => import('../pages/public/CertificateVerify'));
const InstallApp = lazyPage(() => import('../pages/public/InstallApp'));
const AppPoster = lazyPage(() => import('../pages/dashboard/AppPoster'));
const Register = lazyPage(() => import('../pages/public/Register'));
const ForgotPassword = lazyPage(() => import('../pages/public/ForgotPassword'));
const ResetPassword = lazyPage(() => import('../pages/public/ResetPassword'));
const NotFound = lazyPage(() => import('../pages/NotFound'));

// Dashboard Pages
const Dashboard = lazyPage(() => import('../pages/dashboard/Dashboard'));
const CategoryDetail = lazyPage(() => import('../pages/dashboard/CategoryDetail'));
const ChaluKhatedar = lazyPage(() => import('../pages/dashboard/ChaluKhatedar'));
const Profile = lazyPage(() => import('../pages/dashboard/Profile'));
const ChangePassword = lazyPage(() => import('../pages/dashboard/ChangePassword'));
const Components = lazyPage(() => import('../pages/dashboard/components/Components'));
const NodniForm = lazyPage(() => import('../pages/dashboard/nodni-form/NodniForm'));
const MalmattaNodni = lazyPage(() => import('../pages/dashboard/malmatta-nodni/MalmattaNodni'));
const DuplicateMobiles = lazyPage(() => import('../pages/dashboard/malmatta-nodni/DuplicateMobiles'));
const PersonalExpense = lazyPage(() => import('../pages/dashboard/PersonalExpense'));
const PropertyHistory = lazyPage(() => import('../pages/dashboard/malmatta-nodni/PropertyHistory'));
const CollectionDaybook = lazyPage(() => import('../pages/dashboard/vasuli/CollectionDaybook'));
const CollectionDashboard = lazyPage(() => import('../pages/dashboard/vasuli/CollectionDashboard'));
const BulkReminder = lazyPage(() => import('../pages/dashboard/vasuli/BulkReminder'));
const PropertyLedger = lazyPage(() => import('../pages/dashboard/vasuli/PropertyLedger'));
const MyComplaints = lazyPage(() => import('../pages/dashboard/MyComplaints'));
const GrievancesAdmin = lazyPage(() => import('../pages/dashboard/GrievancesAdmin'));
const NodniImportLog = lazyPage(() => import('../pages/dashboard/nodni-form/NodniImportLog'));
const MyPayments = lazyPage(() => import('../pages/dashboard/MyPayments'));
const MyNotifications = lazyPage(() => import('../pages/dashboard/MyNotifications'));
const CitizenNotifications = lazyPage(() => import('../pages/dashboard/CitizenNotifications'));
const CollectionMode = lazyPage(() => import('../pages/dashboard/vasuli/CollectionMode'));
const MalmattaFerfar = lazyPage(() => import('../pages/dashboard/malmatta-ferfar/MalmattaFerfar'));
const FerfarForm = lazyPage(() => import('../pages/dashboard/malmatta-ferfar/FerfarForm'));
const FerfarPdfManagement = lazyPage(() => import('../pages/dashboard/malmatta-ferfar/FerfarPdfManagement'));
const KarAakarani = lazyPage(() => import('../pages/dashboard/kar-aakarani/KarAakarani'));
const Vasuli = lazyPage(() => import('../pages/dashboard/vasuli/Vasuli'));
const VasuliForm = lazyPage(() => import('../pages/dashboard/vasuli/VasuliForm'));
const ViewVasuli = lazyPage(() => import('../pages/dashboard/vasuli/ViewVasuli'));
const Namuna8Print = lazyPage(() => import('../pages/dashboard/malmatta-nodni/Namuna8Print'));
const Namuna8SarkariPrint = lazyPage(() => import('../pages/dashboard/malmatta-nodni/Namuna8SarkariPrint'));
const Namuna8NewPrint = lazyPage(() => import('../pages/dashboard/malmatta-nodni/Namuna8NewPrint'));
const Namuna8ImagesPrint = lazyPage(() => import('../pages/dashboard/malmatta-nodni/Namuna8ImagesPrint'));
const Namuna9Print = lazyPage(() => import('../pages/dashboard/malmatta-nodni/Namuna9Print'));
const Ahval = lazyPage(() => import('../pages/dashboard/ahval/Ahval'));
const Certificates = lazyPage(() => import('../pages/dashboard/certificates/Certificates'));
const CertificatePage = lazyPage(() => import('../pages/dashboard/certificates/CertificatePage'));
const AadharList = lazyPage(() => import('../pages/dashboard/ahval/AadharList'));
const AadharReport = lazyPage(() => import('../pages/dashboard/ahval/AadharReport'));
const MobileList = lazyPage(() => import('../pages/dashboard/ahval/MobileList'));
const MobileReport = lazyPage(() => import('../pages/dashboard/ahval/MobileReport'));
const PaniList = lazyPage(() => import('../pages/dashboard/ahval/PaniList'));
const PaniReport = lazyPage(() => import('../pages/dashboard/ahval/PaniReport'));
const ShouchalayList = lazyPage(() => import('../pages/dashboard/ahval/ShouchalayList'));
const ShouchalayReport = lazyPage(() => import('../pages/dashboard/ahval/ShouchalayReport'));
const MalmattaDurusti = lazyPage(() => import('../pages/dashboard/ahval/MalmattaDurusti'));
const MalmattaDharkachiReport = lazyPage(() => import('../pages/dashboard/ahval/MalmattaDharkachiReport'));
const DharkachiYadiCard = lazyPage(() => import('../pages/dashboard/ahval/DharkachiYadiCard'));
const GhosvaraCard = lazyPage(() => import('../pages/dashboard/ahval/GhosvaraCard'));
const Namuna9Card = lazyPage(() => import('../pages/dashboard/ahval/Namuna9Card'));
const Namuna9NewCard = lazyPage(() => import('../pages/dashboard/ahval/Namuna9NewCard'));
const Namuna9GhosvaraCard = lazyPage(() => import('../pages/dashboard/ahval/Namuna9GhosvaraCard'));
const Bill129Card = lazyPage(() => import('../pages/dashboard/ahval/Bill129Card'));
const AnukramikaCard = lazyPage(() => import('../pages/dashboard/ahval/AnukramikaCard'));
const Namuna8AnukramikaReport = lazyPage(() => import('../pages/dashboard/ahval/Namuna8AnukramikaReport'));
const Namuna8NewMultiReport = lazyPage(() => import('../pages/dashboard/ahval/Namuna8NewMultiReport'));
const Namuna8ImagesMultiReport = lazyPage(() => import('../pages/dashboard/ahval/Namuna8ImagesMultiReport'));
const Namuna8MultiReport = lazyPage(() => import('../pages/dashboard/ahval/Namuna8MultiReport'));
const Namuna8GhosvaraReport = lazyPage(() => import('../pages/dashboard/ahval/Namuna8GhosvaraReport'));
const Namuna8SarkariMultiReport = lazyPage(() => import('../pages/dashboard/ahval/Namuna8SarkariMultiReport'));
const Namuna9AnukramikaReport = lazyPage(() => import('../pages/dashboard/ahval/Namuna9AnukramikaReport'));
const Namuna9MultiReport = lazyPage(() => import('../pages/dashboard/ahval/Namuna9MultiReport'));
const Namuna9NewMultiReport = lazyPage(() => import('../pages/dashboard/ahval/Namuna9NewMultiReport'));
const Namuna9GhosvaraReport = lazyPage(() => import('../pages/dashboard/ahval/Namuna9GhosvaraReport'));
const Bill129_1Report = lazyPage(() => import('../pages/dashboard/ahval/Bill129_1Report'));
const Bill129_2Report = lazyPage(() => import('../pages/dashboard/ahval/Bill129_2Report'));
const ImlaKarReport = lazyPage(() => import('../pages/dashboard/ahval/ImlaKarReport'));
const ImlaKarAnukramikaReport = lazyPage(() => import('../pages/dashboard/ahval/ImlaKarAnukramikaReport'));
const Namuna8 = lazyPage(() => import('../pages/dashboard/ahval/Namuna8'));
const Namuna9 = lazyPage(() => import('../pages/dashboard/ahval/Namuna9'));
const BillWard = lazyPage(() => import('../pages/dashboard/ahval/BillWard'));
const ImlaKar = lazyPage(() => import('../pages/dashboard/ahval/ImlaKar'));
const GhosvaraReport = lazyPage(() => import('../pages/dashboard/ahval/GhosvaraReport'));
const PaniMeterBill = lazyPage(() => import('../pages/dashboard/ahval/PaniMeterBill'));
const WaterMeterMultiReport = lazyPage(() => import('../pages/dashboard/water-meter/WaterMeterMultiReport'));
const Loaders = lazyPage(() => import('../pages/dashboard/loaders/Loaders'));
const CitizenDashboard = lazyPage(() => import('../pages/dashboard/CitizenDashboard'));
const CitizenProfile = lazyPage(() => import('../pages/dashboard/CitizenProfile'));
const CitizenMalmatta = lazyPage(() => import('../pages/dashboard/CitizenMalmatta'));
const CitizenBill = lazyPage(() => import('../pages/dashboard/CitizenBill'));
const CitizenHelpline = lazyPage(() => import('../pages/dashboard/CitizenHelpline'));
const Helpline = lazyPage(() => import('../pages/dashboard/helpline/Helpline'));
const CitizenPosts = lazyPage(() => import('../pages/dashboard/CitizenPosts'));
const Posts = lazyPage(() => import('../pages/dashboard/posts/Posts'));
const WaterMeter = lazyPage(() => import('../pages/dashboard/water-meter/WaterMeter'));
const WaterMeterDetail = lazyPage(() => import('../pages/dashboard/water-meter/WaterMeterDetail'));
const WaterFieldReading = lazyPage(() => import('../pages/dashboard/water-meter/WaterFieldReading'));
const CitizenWaterBill = lazyPage(() => import('../pages/dashboard/CitizenWaterBill'));

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const location = useLocation();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  // super_user must pick a gram panchayat before using any page
  if (isSuperUser() && !getActiveGp() && location.pathname !== '/select-gp') {
    return <Navigate to="/select-gp" replace />;
  }

  // permission guard: if this page is not allowed for the user, send them to a
  // page they DO have access to (their landing page).
  const landing = getLandingPath();
  const path = location.pathname;
  if (path.startsWith('/certificates')) {
    if (!canAnyCertificate() && path !== landing) return <Navigate to={landing} replace />;
  } else {
    const mod = moduleForPath(path);
    // citizens may always view their own pages (helpline directory, posts feed,
    // and their private expense diary) — no permission needed for these.
    const citizenAllowed = isCitizen() && (mod === 'helpline' || mod === 'gp_posts' || mod === 'personal_expense');
    if (mod && !canModule(mod) && !citizenAllowed && path !== landing) return <Navigate to={landing} replace />;
  }

  return <>{children}</>;
};

// Guest-only routes (home + auth pages). A logged-in user who lands here — via
// the root URL or by typing the URL directly — is sent to their landing page
// (dashboard if permitted, otherwise the first page they have access to).
const GuestRoute = ({ children }: ProtectedRouteProps) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  return isAuthenticated ? <Navigate to={getLandingPath()} replace /> : <>{children}</>;
};

// Dashboard home: only for users with dashboard permission; others are sent to
// their first permitted page (prevents opening /dashboard directly without access).
const DashboardHome = () => {
  return canModule('dashboard') ? <Dashboard /> : <Navigate to={getLandingPath()} replace />;
};

// Citizen dashboard home: only citizens see it; any other logged-in user is
// bounced to their own landing page.
const CitizenHome = () => {
  return isCitizen() ? <CitizenDashboard /> : <Navigate to={getLandingPath()} replace />;
};

// /profile: citizens get their own citizen profile; staff get the regular one.
const ProfileHome = () => {
  return isCitizen() ? <CitizenProfile /> : <Profile />;
};

// /my-property: citizen-only view of their own registered property.
const MyPropertyHome = () => {
  return isCitizen() ? <CitizenMalmatta /> : <Navigate to={getLandingPath()} replace />;
};

// /my-bill: citizen-only tax demand bill.
const MyBillHome = () => {
  return isCitizen() ? <CitizenBill /> : <Navigate to={getLandingPath()} replace />;
};

// /my-complaints: citizen-only grievance page (direct, no permission).
const MyComplaintsHome = () => {
  return isCitizen() ? <MyComplaints /> : <Navigate to={getLandingPath()} replace />;
};

// /my-payments: citizen-only payment history + receipt (direct, no permission).
const MyPaymentsHome = () => {
  return isCitizen() ? <MyPayments /> : <Navigate to={getLandingPath()} replace />;
};

// /my-notifications: citizen-only in-app notifications (direct, no permission).
const MyNotificationsHome = () => {
  return isCitizen() ? <MyNotifications /> : <Navigate to={getLandingPath()} replace />;
};

// /helpline: citizens get the read-only directory; staff get the management page.
const HelplineHome = () => {
  return isCitizen() ? <CitizenHelpline /> : <Helpline />;
};

// /posts: citizens get the notices feed; staff get the management page.
const PostsHome = () => {
  return isCitizen() ? <CitizenPosts /> : <Posts />;
};

// Water meter management is staff-only; citizens are bounced to their landing.
const StaffOnly = ({ children }: { children: React.ReactNode }) => {
  return isCitizen() ? <Navigate to={getLandingPath()} replace /> : <>{children}</>;
};

// /water-bill: citizen-only read-only water bill.
const WaterBillHome = () => {
  return isCitizen() ? <CitizenWaterBill /> : <Navigate to={getLandingPath()} replace />;
};

export const createRouter = (handleLogout: () => void) =>
  createBrowserRouter([
    {
      path: '/',
      element: <PublicLayout />,
      children: [
        { index: true, element: <GuestRoute><Home /></GuestRoute> },
        { path: 'about', element: <About /> },
        { path: 'contact', element: <Contact /> },
        { path: 'villages', element: <Villages /> },
        { path: 'gp/:id', element: <VillageProfile /> },
        { path: 'partners', element: <Partners /> },
        { path: 'terms', element: <LegalPage pageKey="terms" fallbackTitle="Terms of Service" /> },
        { path: 'privacy', element: <LegalPage pageKey="privacy" fallbackTitle="Privacy Policy" /> },
        { path: 'disclaimer', element: <LegalPage pageKey="disclaimer" fallbackTitle="Disclaimer" /> },
        { path: 'login', element: <GuestRoute><Login /></GuestRoute> },
        { path: 'register', element: <GuestRoute><Register /></GuestRoute> },
        { path: 'forgot-password', element: <GuestRoute><ForgotPassword /></GuestRoute> },
        { path: 'reset-password', element: <GuestRoute><ResetPassword /></GuestRoute> },
      ],
    },
    {
      // PUBLIC scanned-QR report viewer (no login, no layout)
      path: '/r/:token',
      element: <PublicReportViewer />,
    },
    {
      // PUBLIC certificate authenticity check (scanned from a certificate's QR)
      path: '/verify/:token',
      element: <CertificateVerify />,
    },
    {
      // PUBLIC install landing page — target of the scanned "App QR poster" (no login, no layout)
      path: '/install',
      element: <InstallApp />,
    },
    {
      // Printable QR poster generator for GP staff (standalone, login required)
      path: '/app-poster',
      element: (
        <ProtectedRoute>
          <AppPoster />
        </ProtectedRoute>
      ),
    },
    {
      // super_user: pick the gram panchayat to work in (standalone, no dashboard layout)
      path: '/select-gp',
      element: (
        <ProtectedRoute>
          <SelectGramPanchayat />
        </ProtectedRoute>
      ),
    },
    {
      path: '/nodni-form',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <NodniForm /> },
      ],
    },
    {
      path: '/nodni-import-log',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <NodniImportLog /> },
      ],
    },
    {
      path: '/malmatta-nodni',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <MalmattaNodni /> },
        { path: 'duplicates', element: <DuplicateMobiles /> },
      ],
    },
    {
      path: '/property-history',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <PropertyHistory /> },
      ],
    },
    {
      path: '/collection-daybook',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <CollectionDaybook /> },
      ],
    },
    {
      path: '/collection-dashboard',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <CollectionDashboard /> },
      ],
    },
    {
      path: '/bulk-reminder',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <BulkReminder /> },
      ],
    },
    {
      // Personal / GP expense diary — citizen: direct; staff: permission-gated (personal_expense)
      path: '/personal-expense',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <PersonalExpense /> },
      ],
    },
    {
      path: '/property-ledger/:nodniId',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <PropertyLedger /> },
      ],
    },
    {
      path: '/collection-mode',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <CollectionMode /> },
      ],
    },
    {
      path: '/malmatta-ferfar',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <MalmattaFerfar /> },
        { path: 'ferfar-form', element: <FerfarForm /> },
        { path: 'pdf-management', element: <FerfarPdfManagement /> },
      ],
    },
    {
      path: '/kar-aakarani',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <KarAakarani /> },
      ],
    },
    {
      path: '/vasuli',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <Vasuli /> },
        { path: 'vasuli-form', element: <VasuliForm /> },
      ],
    },
    {
      path: '/view-vasuli',
      element: (
        <ProtectedRoute>
          <ViewVasuli />
        </ProtectedRoute>
      ),
    },
    {
      path: '/namuna-8-1',
      element: (
        <ProtectedRoute>
          <Namuna8Print />
        </ProtectedRoute>
      ),
    },
    {
      path: '/namuna-8-sarkari-1',
      element: (
        <ProtectedRoute>
          <Namuna8SarkariPrint />
        </ProtectedRoute>
      ),
    },
    {
      path: '/namuna-8-new-1',
      element: (
        <ProtectedRoute>
          <Namuna8NewPrint />
        </ProtectedRoute>
      ),
    },
    {
      path: '/namuna-8-images-1',
      element: (
        <ProtectedRoute>
          <Namuna8ImagesPrint />
        </ProtectedRoute>
      ),
    },
    {
      path: '/namuna-9-1',
      element: (
        <ProtectedRoute>
          <Namuna9Print />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-aadhar-report',
      element: (
        <ProtectedRoute>
          <AadharReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-mobile-report',
      element: (
        <ProtectedRoute>
          <MobileReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-pani-report',
      element: (
        <ProtectedRoute>
          <PaniReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-shouchalay-report',
      element: (
        <ProtectedRoute>
          <ShouchalayReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-dharkachi-yadi',
      element: (
        <ProtectedRoute>
          <MalmattaDharkachiReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-dharkachi-yadi-card',
      element: (
        <ProtectedRoute>
          <DharkachiYadiCard />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-ghosvara-card',
      element: (
        <ProtectedRoute>
          <GhosvaraCard />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-namuna9-card',
      element: (
        <ProtectedRoute>
          <Namuna9Card />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-namuna9-new-card',
      element: (
        <ProtectedRoute>
          <Namuna9NewCard />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-namuna9-ghosvara-card',
      element: (
        <ProtectedRoute>
          <Namuna9GhosvaraCard />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-bill-129-card',
      element: (
        <ProtectedRoute>
          <Bill129Card />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-anukramika-card',
      element: (
        <ProtectedRoute>
          <AnukramikaCard />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-namuna8-anukramika',
      element: (
        <ProtectedRoute>
          <Namuna8AnukramikaReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-namuna8-new-multi',
      element: (
        <ProtectedRoute>
          <Namuna8NewMultiReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-namuna8-images-multi',
      element: (
        <ProtectedRoute>
          <Namuna8ImagesMultiReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-namuna8-multi',
      element: (
        <ProtectedRoute>
          <Namuna8MultiReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-namuna8-ghosvara',
      element: (
        <ProtectedRoute>
          <Namuna8GhosvaraReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-namuna8-sarkari-multi',
      element: (
        <ProtectedRoute>
          <Namuna8SarkariMultiReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-namuna9-anukramika',
      element: (
        <ProtectedRoute>
          <Namuna9AnukramikaReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-namuna9-multi',
      element: (
        <ProtectedRoute>
          <Namuna9MultiReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-namuna9-new-multi',
      element: (
        <ProtectedRoute>
          <Namuna9NewMultiReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-namuna9-ghosvara',
      element: (
        <ProtectedRoute>
          <Namuna9GhosvaraReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-bill-129-1',
      element: (
        <ProtectedRoute>
          <Bill129_1Report />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-bill-129-2',
      element: (
        <ProtectedRoute>
          <Bill129_2Report />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-imlakar',
      element: (
        <ProtectedRoute>
          <ImlaKarReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/water-meter-report',
      element: (
        <ProtectedRoute>
          <WaterMeterMultiReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/view-imlakar-anukramika',
      element: (
        <ProtectedRoute>
          <ImlaKarAnukramikaReport />
        </ProtectedRoute>
      ),
    },
    {
      path: '/certificates',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <Certificates /> },
        { path: ':slug', element: <CertificatePage /> },
      ],
    },
    {
      path: '/ahval',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <Ahval /> },
        { path: 'aadhar-list', element: <AadharList /> },
        { path: 'mobile-list', element: <MobileList /> },
        { path: 'pani-list', element: <PaniList /> },
        { path: 'shouchalay-list', element: <ShouchalayList /> },
        { path: 'malmatta-durusti', element: <MalmattaDurusti /> },
        { path: 'namuna8', element: <Namuna8 /> },
        { path: 'namuna9', element: <Namuna9 /> },
        { path: 'bill-ward', element: <BillWard /> },
        { path: 'namuna10', element: <Vasuli /> },
        { path: 'imla-kar', element: <ImlaKar /> },
        { path: 'pani-meter-bill', element: <PaniMeterBill /> },
        { path: 'ghosvara', element: <GhosvaraReport /> },
      ],
    },
    {
      path: '/loaders',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <Loaders /> },
      ],
    },
    {
      path: '/dashboard',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <DashboardHome /> },
        { path: 'chalu-khatedar', element: <ChaluKhatedar /> },
        { path: 'adhikrut', element: <ChaluKhatedar title="अधिकृत" prakar="adhikrut" /> },
        { path: 'indira-awas', element: <ChaluKhatedar title="इंदिरा आवास" prakar="gharkul" /> },
        { path: 'imlakar', element: <ChaluKhatedar title="इमलाकर" prakar="imlakar" /> },
        { path: 'ghar-kar', element: <ChaluKhatedar title="घर कर" prakar="gharkar" /> },
        { path: 'audogyik', element: <ChaluKhatedar title="औद्योगिक" prakar="audogyik" /> },
        { path: 'manora', element: <ChaluKhatedar title="मनोरा" prakar="manora" /> },
        { path: 'category/:categoryId', element: <CategoryDetail /> },
      ],
    },
    {
      path: '/citizen-dashboard',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <CitizenHome /> },
      ],
    },
    {
      path: '/my-property',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <MyPropertyHome /> },
      ],
    },
    {
      path: '/my-bill',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <MyBillHome /> },
      ],
    },
    {
      path: '/my-complaints',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <MyComplaintsHome /> },
      ],
    },
    {
      path: '/my-payments',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <MyPaymentsHome /> },
      ],
    },
    {
      path: '/my-notifications',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <MyNotificationsHome /> },
      ],
    },
    {
      path: '/citizen-notifications',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <CitizenNotifications /> },
      ],
    },
    {
      path: '/grievances',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <GrievancesAdmin /> },
      ],
    },
    {
      path: '/helpline',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <HelplineHome /> },
      ],
    },
    {
      path: '/posts',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <PostsHome /> },
      ],
    },
    {
      path: '/water-meter',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <StaffOnly><WaterMeter /></StaffOnly> },
        { path: 'field-reading', element: <StaffOnly><WaterFieldReading /></StaffOnly> },
        { path: ':id', element: <StaffOnly><WaterMeterDetail /></StaffOnly> },
      ],
    },
    {
      path: '/water-bill',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <WaterBillHome /> },
      ],
    },
    {
      path: '/profile',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <ProfileHome /> },
      ],
    },
    {
      path: '/change-password',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <ChangePassword /> },
      ],
    },
    {
      path: '/components',
      element: (
        <ProtectedRoute>
          <DashboardLayout onLogout={handleLogout} />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <Components /> },
      ],
    },
    {
      // When maintenance is OFF, the leftover /maintenance URL (set during
      // maintenance) should send the user to home — not 404.
      path: '/maintenance',
      element: <Navigate to="/" replace />,
    },
    {
      path: '*',
      element: <NotFound />,
    },
  ]);
