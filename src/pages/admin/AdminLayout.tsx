import React, { useState } from 'react';
import { BlogPost, Page, AppSettings, Laptop } from '../../types';
import { AdminDashboardPage } from './AdminDashboardPage';
import { AdminBlogPage } from './AdminBlogPage';
import AdminLaptopsPage from './AdminLaptopsPage';
import { AdminSettingsPage } from './AdminSettingsPage';
import { SunIcon, MoonIcon, MenuIcon, RefreshIcon } from '../../components/Icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../components/Toast';
import { NavLink, Routes, Route, useNavigate, useLocation } from 'react-router-dom';

// AdminSubPage type for navigation (currently handled via react-router)
type _AdminSubPage = 'dashboard' | 'laptops' | 'blog' | 'settings';

interface AdminLayoutProps {
    setPage: (page: Page) => void;
    onLogout: () => void;
    blogPosts: BlogPost[];
    laptops?: Laptop[];
    onSaveLaptop?: (laptop: Laptop) => void;
    onDeleteLaptop?: (id: number) => void;
    onSaveBlogPost: (post: BlogPost) => void;
    onDeleteBlogPost: (id: number) => void;
    appSettings: AppSettings;
    setAppSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
    onSaveSettings: (settings: AppSettings) => void;
    onRefresh?: () => void;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
    setPage, onLogout, blogPosts, laptops,
    onSaveBlogPost, onDeleteBlogPost,
    onSaveLaptop, onDeleteLaptop,
    appSettings, setAppSettings: _setAppSettings, onSaveSettings, onRefresh
}) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const navigate = useNavigate();
    const { showToast } = useToast();
    const location = useLocation();

    const safeBlogPosts = blogPosts ?? [];
    const safeLaptops = laptops ?? [];

    const supabaseConfigured = !!import.meta.env.VITE_SUPABASE_URL && !!import.meta.env.VITE_SUPABASE_ANON_KEY;
    const cloudinaryConfigured = !!import.meta.env.VITE_CLOUDINARY_CLOUD_NAME && !!import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    const { theme, setTheme } = useTheme();

    const toggleTheme = () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    };

    // Close sidebar on navigation for mobile
    React.useEffect(() => {
        try {
            if (isSidebarOpen && typeof window !== 'undefined' && window.innerWidth <= 768) {
                setIsSidebarOpen(false);
            }
        } catch (e) {
            // ignore
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.pathname]);

    const logoUrl = theme === 'dark'
        ? appSettings.logoDarkUrl || appSettings.logoLightUrl
        : appSettings.logoLightUrl || appSettings.logoDarkUrl;

    return (
        <>
            {isSidebarOpen && <div className="admin-sidebar-overlay visible" onClick={() => setIsSidebarOpen(false)}></div>}
            <div className="admin-layout">
                <aside className={`admin-sidebar ${isSidebarOpen ? 'open' : ''}`}>
                    <div className="logo" role="button" tabIndex={0} onClick={() => { try { setPage && setPage('home'); } catch { /* ignore */ }; setIsSidebarOpen(false); navigate('/'); }} onKeyPress={(e) => { if (e.key === 'Enter' || e.key === ' ') { try { setPage && setPage('home'); } catch { /* ignore */ }; setIsSidebarOpen(false); navigate('/'); } }}>
                        {logoUrl ? <img src={logoUrl} alt={`${appSettings.brandName} Logo`} /> : appSettings.brandName}
                    </div>
                    <ul className="admin-nav">
                        <li><NavLink to="/admin" end className={({ isActive }) => isActive ? 'active' : ''} onClick={() => setIsSidebarOpen(false)}>Dashboard</NavLink></li>
                        <li><NavLink to="/admin/laptops" className={({ isActive }) => isActive ? 'active' : ''} onClick={() => setIsSidebarOpen(false)}>Laptop</NavLink></li>
                        <li><NavLink to="/admin/blog" className={({ isActive }) => isActive ? 'active' : ''} onClick={() => setIsSidebarOpen(false)}>Blog</NavLink></li>
                        <li><NavLink to="/admin/settings" className={({ isActive }) => isActive ? 'active' : ''} onClick={() => setIsSidebarOpen(false)}>Pengaturan</NavLink></li>
                    </ul>
                    <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                        <button onClick={() => { try { setPage && setPage('home'); } catch { /* ignore */ }; navigate('/'); }}>Kembali ke Situs</button>
                        <button onClick={onLogout}>Logout</button>
                    </div>
                </aside>
                <main className="admin-main">
                    {(!supabaseConfigured || !cloudinaryConfigured) && (
                        <div className="admin-env-warning">
                            <strong>Perhatian:</strong> Konfigurasi Supabase/Cloudinary belum lengkap. Cek README untuk setup.
                            <a href="/README.md" target="_blank" rel="noreferrer" style={{ marginLeft: '8px' }}>Lihat README</a>
                        </div>
                    )}
                    <div className="admin-header">
                        <button className="admin-hamburger" onClick={() => setIsSidebarOpen(true)}>
                            <MenuIcon />
                        </button>
                        <div className="admin-header-actions">
                            <button
                                className="btn-icon"
                                aria-label="Muat ulang data"
                                onClick={async () => {
                                    if (isRefreshing) return;
                                    setIsRefreshing(true);
                                    try {
                                        if (typeof onRefresh === 'function') {
                                            await Promise.resolve(onRefresh());
                                        } else {
                                            window.location.reload();
                                        }
                                        try { showToast('Data berhasil dimuat ulang', 'success'); } catch { /* toast optional */ }
                                    } catch (err) {
                                        console.warn('Refresh failed', err);
                                        try { showToast('Gagal memuat ulang data', 'error'); } catch { /* toast optional */ }
                                    } finally {
                                        setIsRefreshing(false);
                                    }
                                }}
                                disabled={isRefreshing}
                            >
                                {isRefreshing ? <div className="spinner" aria-hidden /> : <RefreshIcon />}
                            </button>
                            <button
                                className="theme-toggle"
                                onClick={toggleTheme}
                                aria-label={theme === 'light' ? 'Ganti ke mode gelap' : 'Ganti ke mode terang'}
                            >
                                {theme === 'light' ? <MoonIcon /> : <SunIcon />}
                            </button>
                        </div>
                    </div>

                    <Routes>
                        <Route index element={<AdminDashboardPage laptopCount={safeLaptops.length} blogPostCount={safeBlogPosts.length} />} />
                        <Route path="laptops" element={onSaveLaptop ? <AdminLaptopsPage laptops={safeLaptops} onSave={onSaveLaptop} onDelete={onDeleteLaptop || (() => { })} /> : <div className="admin-page-container">Halaman Laptop belum dikonfigurasi.</div>} />
                        <Route path="blog" element={<AdminBlogPage blogPosts={safeBlogPosts} onSave={onSaveBlogPost} onDelete={onDeleteBlogPost} />} />
                        <Route path="settings" element={<AdminSettingsPage appSettings={appSettings} onSaveSettings={onSaveSettings} />} />
                    </Routes>
                </main>
            </div>
        </>
    );
};