import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ExploreChefsPage } from './pages/ExploreChefsPage.tsx';
import {
  CitiesDirectoryPage,
  CityDetailPage,
  CultureDetailPage,
  CulturesDirectoryPage,
} from './pages/CitiesAndCulturesPages.tsx';
import { ChefProfilePage } from './pages/ChefProfilePage.tsx';
import { JoinChefPage } from './pages/JoinChefPage.tsx';
import { CustomerAccountPage } from './pages/CustomerAccountPage.tsx';
import { ChefStudioPage } from './pages/ChefStudioPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { AboutPage, ContactPage, PackagesPage, PolicyPage } from './pages/PackagesAndInfoPages.tsx';

function MarketplaceRouter() {
  const { route, loading, toast } = useMarketplace();

  const renderPage = () => {
    if (loading) {
      return (
        <div className="max-w-7xl mx-auto px-4 py-24 text-center text-sm text-stone-500">
          Loading GharKaZaiqa Marketplace...
        </div>
      );
    }

    switch (route.page) {
      case 'home':
        return <HomePage />;
      case 'explore':
        return (
          <ExploreChefsPage
            initialCityId={route.cityId}
            initialAreaId={route.areaId}
            initialCultureId={route.cultureId}
            initialQuery={route.query}
          />
        );
      case 'cities':
        return <CitiesDirectoryPage />;
      case 'city':
        return <CityDetailPage cityId={route.cityId} areaId={route.areaId} />;
      case 'cultures':
        return <CulturesDirectoryPage />;
      case 'culture':
        return <CultureDetailPage cultureId={route.cultureId} />;
      case 'chef':
        return <ChefProfilePage chefId={route.chefId} initialTab={route.initialTab} />;
      case 'join-chef':
        return <JoinChefPage />;
      case 'packages':
        return <PackagesPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'account':
        return <CustomerAccountPage />;
      case 'chef-studio':
        return <ChefStudioPage />;
      case 'admin':
        return <AdminDashboardPage />;
      case 'policy':
        return <PolicyPage section={route.section} />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-stone-900">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <CartDrawer />
      <AuthModal />
      {toast && (
        <div className="fixed bottom-5 end-5 z-50 bg-stone-900 text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <MarketplaceProvider>
      <MarketplaceRouter />
    </MarketplaceProvider>
  );
}
