import { AppProvider, useApp } from './context/AppContext.tsx';
import { Footer } from './components/Footer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { InsightsPage } from './pages/InsightsPage.tsx';
import { PropertiesPage } from './pages/PropertiesPage.tsx';
import { PropertyDetailsPage } from './pages/PropertyDetailsPage.tsx';
import { SavedComparePage } from './pages/SavedComparePage.tsx';
import { SellPropertyPage } from './pages/SellPropertyPage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';

function MainRouter() {
  const { currentPath, mapsQuotaExceeded, error, refreshData } = useApp();

  const renderPage = () => {
    if (currentPath === '/' || currentPath === '') return <HomePage />;
    if (currentPath === '/properties') return <PropertiesPage />;
    if (currentPath === '/projects') return <PropertiesPage projectsOnly />;
    if (currentPath.startsWith('/properties/')) {
      const slug = currentPath.replace('/properties/', '').split('/')[0];
      return <PropertyDetailsPage slug={slug} />;
    }
    if (currentPath === '/sell') return <SellPropertyPage />;
    if (currentPath === '/about') return <AboutPage />;
    if (currentPath === '/services') return <ServicesPage />;
    if (currentPath === '/contact') return <ContactPage />;
    if (currentPath === '/insights') return <InsightsPage />;
    if (currentPath === '/saved') return <SavedComparePage />;
    if (currentPath === '/admin') return <AdminPage />;
    return <HomePage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#252525]">
      {/* Google Maps Demo Key Quota Banner (Section 8 Case A) */}
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar />

      {error && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-3 text-xs text-red-900 flex items-center justify-center gap-4">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void refreshData()}
            className="underline font-medium cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <main className="flex-1">{renderPage()}</main>

      <Footer />
      <WhatsAppFloatingButton />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainRouter />
    </AppProvider>
  );
}
