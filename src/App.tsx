import React, { useState, useEffect, Suspense } from 'react';
import { Routes, Route, useNavigate, useParams, useLocation } from 'react-router-dom';
import { ToastProvider } from './components/Toast';
import { WishlistProvider } from './contexts/WishlistContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider, useAuth } from './providers/AuthProvider';
import { DataProvider, useData } from './providers/DataProvider';
import { AppSettingsProvider, useAppSettings } from './providers/AppSettingsProvider';
import { Page, BlogPost, Laptop } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { StickyWhatsAppButton } from './components/StickyWhatsAppButton';
import { HomePage } from './pages/HomePage';
import { BlogPage } from './pages/BlogPage';
import { BlogDetailPage } from './pages/BlogDetailPage';
import { LaptopsPage } from './pages/LaptopsPage';
import { LaptopDetailPage } from './pages/LaptopDetailPage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { WishlistPage } from './pages/WishlistPage';
import { ContactPage } from './pages/ContactPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import Loading from './components/Loading';
import { LaptopDetailSkeleton, BlogDetailSkeleton } from './components/DetailSkeletons';

const AdminLayout = React.lazy(() => import('./pages/admin/AdminLayout').then(module => ({ default: module.AdminLayout })));

// Route wrapper for blog detail
const BlogDetailWrapper: React.FC<{ blogPosts: BlogPost[]; setPage: (p: Page) => void; isLoading: boolean }> = ({ blogPosts, setPage, isLoading }) => {
  const params = useParams();
  const slug = params.slug || '';
  const id = Number(slug.split('-')[0]);
  const post = blogPosts.find(p => p.id === id || p.slug === slug) || null;

  useEffect(() => {
    if (post) setPage('blogDetail');
  }, [post, setPage]);

  // Show skeleton while data is being fetched
  if (isLoading && !post) {
    return <BlogDetailSkeleton />;
  }

  return post
    ? <BlogDetailPage post={post} setPage={setPage} />
    : <div className="page-container container"><h1>Artikel tidak ditemukan</h1></div>;
};

// Route wrapper for laptop detail
const LaptopDetailWrapper: React.FC<{ laptops: Laptop[]; setPage: (p: Page) => void; isLoading: boolean }> = ({ laptops, setPage, isLoading }) => {
  const params = useParams();
  const slug = params.slug || '';
  const id = Number(slug.split('-')[0]);
  const laptop = laptops.find(l => l.id === id || l.slug === slug) || null;

  useEffect(() => {
    if (laptop) setPage('laptopDetail');
  }, [laptop, setPage]);

  // Show skeleton while data is being fetched
  if (isLoading && !laptop) {
    return <LaptopDetailSkeleton />;
  }

  if (laptop) {
    return <LaptopDetailPage laptop={laptop} setPage={setPage} onBuyNow={() => { }} />;
  }

  return (
    <div className="page-container">
      <div className="container">
        <div className="page-header">
          <h1>Laptop tidak ditemukan</h1>
          <p>Maaf, kami tidak menemukan laptop dengan alamat yang Anda buka.</p>
        </div>
      </div>
    </div>
  );
};

// Main App Routes Component
const AppRoutes: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login, logout } = useAuth();
  const { laptops, blogPosts, isLoading, refresh, saveLaptop, removeLaptop, saveBlogPost, removeBlogPost } = useData();
  const { appSettings, setAppSettings, saveSettings } = useAppSettings();

  const [page, setPage] = useState<Page>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [homeIsLoading, setHomeIsLoading] = useState(false);

  // Simulate initial home load for skeleton preview
  useEffect(() => {
    setHomeIsLoading(true);
    const t = setTimeout(() => setHomeIsLoading(false), 1500);
    return () => clearTimeout(t);
  }, []);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  const handleLogin = async () => {
    await login();
    navigate('/admin');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin');
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setPage('search');
    navigate('/search');
  };

  const handleViewBlogDetail = (post: BlogPost) => {
    setPage('blogDetail');
    navigate(`/blog/${post.slug || post.id}`);
  };

  const showHeaderFooter = !location.pathname.startsWith('/admin');
  const showWhatsApp = showHeaderFooter && appSettings.whatsappNumber &&
    (location.pathname === '/' || location.pathname.startsWith('/search') || location.pathname === '/laptops');

  return (
    <>
      {showHeaderFooter && (
        <Header
          setPage={setPage}
          appSettings={appSettings}
          setAppSettings={setAppSettings}
          isAuthenticated={isAuthenticated}
        />
      )}

      <main>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                onSearch={handleSearch}
                onViewBlogDetail={handleViewBlogDetail}
                setPage={setPage}
                laptops={laptops}
                blogPosts={blogPosts}
                appSettings={appSettings}
                isLoading={homeIsLoading || isLoading}
              />
            }
          />
          <Route
            path="/blog"
            element={
              <BlogPage
                blogPosts={blogPosts}
                onViewDetail={handleViewBlogDetail}
                isLoading={homeIsLoading || isLoading}
                brandName={appSettings.brandName}
              />
            }
          />
          <Route path="/blog/:slug" element={<BlogDetailWrapper blogPosts={blogPosts} setPage={setPage} isLoading={isLoading} />} />
          <Route path="/laptops/:slug" element={<LaptopDetailWrapper laptops={laptops} setPage={setPage} isLoading={isLoading} />} />
          <Route
            path="/laptops"
            element={
              <LaptopsPage
                allLaptops={laptops}
                onViewDetail={(l) => { setPage('laptopDetail'); navigate(`/laptops/${l.slug || l.id}`); }}
                onBuyNow={() => { }}
                isLoading={homeIsLoading || isLoading}
              />
            }
          />
          <Route path="/search" element={<SearchResultsPage query={searchQuery} setPage={setPage} allLaptops={laptops} />} />
          <Route path="/wishlist" element={<WishlistPage setPage={setPage} allLaptops={laptops} isLoading={isLoading} />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route
            path="/admin/*"
            element={
              isAuthenticated ? (
                <Suspense fallback={<Loading message="Memuat dashboard admin..." size="large" />}>
                  <AdminLayout
                    setPage={setPage}
                    onLogout={handleLogout}
                    onRefresh={refresh}
                    blogPosts={blogPosts}
                    laptops={laptops}
                    onSaveBlogPost={saveBlogPost}
                    onDeleteBlogPost={removeBlogPost}
                    onSaveLaptop={saveLaptop}
                    onDeleteLaptop={removeLaptop}
                    appSettings={appSettings}
                    setAppSettings={setAppSettings}
                    onSaveSettings={saveSettings}
                  />
                </Suspense>
              ) : (
                <AdminLoginPage onLogin={handleLogin} />
              )
            }
          />
          <Route
            path="*"
            element={
              <HomePage
                onSearch={handleSearch}
                onViewBlogDetail={handleViewBlogDetail}
                setPage={setPage}
                laptops={laptops}
                blogPosts={blogPosts}
                appSettings={appSettings}
              />
            }
          />
        </Routes>
      </main>

      {showHeaderFooter && <Footer setPage={setPage} appSettings={appSettings} />}
      {showWhatsApp && <StickyWhatsAppButton whatsappNumber={appSettings.whatsappNumber} />}
    </>
  );
};

// Root App Component - Compose Providers
const App: React.FC = () => (
  <ToastProvider>
    <WishlistProvider>
      <AuthProvider>
        <AppSettingsProvider>
          <DataProvider>
            <ThemeProvider>
              <AppRoutes />
            </ThemeProvider>
          </DataProvider>
        </AppSettingsProvider>
      </AuthProvider>
    </WishlistProvider>
  </ToastProvider>
);

export default App;