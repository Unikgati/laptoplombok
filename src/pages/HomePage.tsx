import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { BlogPost, Page, HeroSlide, AppSettings, Laptop } from '../types';
import { LaptopCard } from '../components/LaptopCard';
import { BlogCard } from '../components/BlogCard';
import BlogSkeleton from '../components/BlogSkeleton';
import LaptopSkeleton from '../components/LaptopSkeleton';
import { SearchIcon } from '../components/Icons';
import Seo from '../components/Seo';

interface HomePageProps {
    onSearch: (query: string) => void;
    onViewBlogDetail: (post: BlogPost) => void;
    setPage: (page: Page) => void;
    laptops: Laptop[];
    blogPosts: BlogPost[];
    appSettings: AppSettings;
    isLoading?: boolean;
}

// Typing placeholder hook
function useTypingPlaceholder(inputRef: React.RefObject<HTMLInputElement>, phrases: string[], typeSpeed = 80, pause = 2000) {
    const idxRef = React.useRef(0);
    const charRef = React.useRef(0);
    const timerRef = React.useRef<number | null>(null);

    React.useEffect(() => {
        if (!phrases || phrases.length === 0) return;
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const el = inputRef.current;
        if (!el) return;

        const nav = (navigator as any);
        const connection = nav && nav.connection;
        if (connection) {
            const saveData = !!connection.saveData;
            const slowTypes = ['slow-2g', '2g', '3g'];
            const effective = connection.effectiveType;
            if (saveData || (effective && slowTypes.includes(effective))) return;
        }

        const isFocused = () => document.activeElement === el;
        const isHidden = () => document.hidden;

        let heroVisible = true;
        const heroEl = el.closest && (el.closest('.hero') as HTMLElement | null);
        let io: IntersectionObserver | null = null;
        if (heroEl && 'IntersectionObserver' in window) {
            heroVisible = false;
            io = new IntersectionObserver((entries) => {
                heroVisible = entries.some(en => en.isIntersecting && en.intersectionRatio > 0);
            }, { threshold: 0.1 });
            io.observe(heroEl);
        }

        const loop = () => {
            if (!el) return;
            if (isHidden() || !heroVisible) {
                timerRef.current = window.setTimeout(loop, 1000);
                return;
            }
            if (isFocused() || (el as HTMLInputElement).value) {
                timerRef.current = window.setTimeout(loop, 500);
                return;
            }

            const phrase = phrases[idxRef.current % phrases.length];
            if (charRef.current <= phrase.length) {
                el.placeholder = phrase.slice(0, charRef.current);
                charRef.current++;
                timerRef.current = window.setTimeout(loop, typeSpeed);
            } else {
                timerRef.current = window.setTimeout(() => {
                    charRef.current = 0;
                    idxRef.current++;
                    timerRef.current = window.setTimeout(loop, 200);
                }, pause);
            }
        };

        loop();

        return () => {
            if (timerRef.current) window.clearTimeout(timerRef.current);
            if (io && heroEl) io.unobserve(heroEl);
            if (el) el.placeholder = '';
        };
    }, [inputRef, phrases, typeSpeed, pause]);
}

const Hero = ({ onSearch, slides, productNames }: { onSearch: (query: string) => void; slides: HeroSlide[]; productNames?: string[] }) => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isFading, setIsFading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const inputRef = React.useRef<HTMLInputElement | null>(null);

    // Fallback slide with gray background if no slides configured
    const fallbackSlide: HeroSlide = {
        id: 0,
        title: 'Selamat Datang',
        subtitle: 'Temukan laptop berkualitas dengan harga terjangkau',
        imageUrl: ''
    };
    const hasSlides = slides && slides.length > 0;
    const activeSlides = hasSlides ? slides : [fallbackSlide];

    const phrases = useMemo(() => {
        if (!productNames || productNames.length === 0) return ['Cari laptop, misal: ThinkPad'];
        const unique = Array.from(new Set(productNames.map(s => (s || '').trim()).filter(Boolean)));
        if (unique.length === 0) return ['Cari laptop, misal: ThinkPad'];
        return unique.slice(0, 12);
    }, [productNames]);

    useTypingPlaceholder(inputRef, phrases, 70, 2200);

    React.useEffect(() => {
        if (activeSlides.length <= 1) return;
        const timer = setTimeout(() => {
            setIsFading(true);
            setTimeout(() => {
                setCurrentSlide((prevSlide) => (prevSlide + 1) % activeSlides.length);
                setIsFading(false);
            }, 500);
        }, 5000);

        return () => clearTimeout(timer);
    }, [currentSlide, activeSlides.length]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            onSearch(searchTerm.trim());
        }
    };

    return (
        <section className="hero">
            {activeSlides.map((slide, index) => (
                <div
                    key={slide.id}
                    className={`hero-slide ${index === currentSlide ? 'active' : ''}`}
                    style={{
                        backgroundImage: slide.imageUrl ? `url(${slide.imageUrl})` : 'none',
                        backgroundColor: slide.imageUrl ? undefined : 'var(--accent-color)' // accent color fallback
                    }}
                    aria-hidden={index !== currentSlide}
                ></div>
            ))}
            <div className="hero-overlay"></div>
            <div className="container hero-content">
                <div className={`hero-text-content ${isFading ? 'fade' : ''}`}>
                    <h1>{activeSlides[currentSlide]?.title || 'Selamat Datang'}</h1>
                    <p>{activeSlides[currentSlide]?.subtitle || ''}</p>
                </div>
                <form className="search-bar" onSubmit={handleSearchSubmit}>
                    <input
                        ref={inputRef}
                        type="text"
                        aria-label="Cari laptop"
                        placeholder=""
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onFocus={() => {
                            if (inputRef.current) inputRef.current.placeholder = '';
                        }}
                    />
                    <button type="submit" aria-label="Cari">
                        <SearchIcon />
                    </button>
                </form>
            </div>
        </section>
    );
};

const BlogSection = ({ blogPosts, setPage, onViewDetail, isLoading }: { blogPosts: BlogPost[], setPage: (page: Page) => void, onViewDetail: (post: BlogPost) => void, isLoading?: boolean }) => {
    const navigate = useNavigate();
    return (
        <section className="blog-section">
            <div className="container">
                <div className="section-header">
                    <h2>Blog & Berita Terbaru</h2>
                    <p>Tips, review, dan berita seputar dunia laptop.</p>
                </div>
                <div className="blog-grid homepage-blog-grid">
                    {isLoading ? (
                        Array.from({ length: 3 }).map((_, i) => <BlogSkeleton key={i} />)
                    ) : (blogPosts && blogPosts.length > 0 ? (
                        blogPosts.slice(0, 4).map(post => <BlogCard key={post.id} post={post} onViewDetail={onViewDetail} />)
                    ) : (
                        <div className="no-results" style={{ padding: '1rem 0' }}>
                            <p>Belum ada artikel. Tambahkan artikel dari dashboard admin.</p>
                        </div>
                    ))}
                </div>
                <div className="section-footer">
                    <button className="btn btn-primary" onClick={() => { navigate('/blog'); try { setPage && setPage('blog'); } catch { } }}>Lihat Semua Artikel</button>
                </div>
            </div>
        </section>
    );
}

export const HomePage: React.FC<HomePageProps> = ({ onSearch, onViewBlogDetail, setPage, laptops = [], blogPosts, appSettings, isLoading = false }) => {
    const productNames = useMemo(() => {
        try {
            if (!laptops || laptops.length === 0) return [] as string[];
            const names = Array.from(new Set(laptops.map((l: Laptop) => (l?.name || '').trim()).filter(Boolean)));
            return names.slice(0, 12);
        } catch (e) { return [] as string[]; }
    }, [laptops]);

    const navigate = useNavigate();

    return (
        <>
            <Seo
                title={`${appSettings?.brandName || 'Saba Computer'} - ${appSettings?.tagline || 'Laptop second berkualitas'}`}
                description={appSettings?.tagline || 'Temukan laptop second berkualitas dengan harga terbaik.'}
                url={window.location.href}
                image={appSettings?.logoLightUrl || undefined}
                siteName={appSettings?.brandName || 'Saba Computer'}
            />
            <Hero onSearch={onSearch} slides={appSettings.heroSlides} productNames={productNames} />

            {/* Laptop products section */}
            <section className="laptops-section" style={{ padding: '40px 0' }}>
                <div className="container">
                    <div className="section-header">
                        <h2>Produk Laptop</h2>
                        <p>Temukan laptop pilihan kami dengan spesifikasi lengkap.</p>
                    </div>
                    <div className="destinations-grid homepage-grid">
                        {isLoading ? (
                            Array.from({ length: 4 }).map((_, i) => <LaptopSkeleton key={i} />)
                        ) : (laptops && laptops.length > 0 ? (
                            laptops.slice(0, 6).map((l: Laptop) => (
                                <LaptopCard
                                    key={l.id}
                                    laptop={l}
                                    showCategories={true}
                                    onViewDetail={(lp: Laptop) => {
                                        try { setPage && setPage('laptopDetail'); } catch { }
                                        try { navigate(`/laptops/${lp.slug || lp.id}`); } catch { }
                                    }}
                                />
                            ))
                        ) : (
                            <div className="no-results" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2rem 0' }}>
                                <p>Belum ada produk laptop. Tambahkan dari dashboard admin.</p>
                            </div>
                        ))}
                    </div>
                    {laptops && laptops.length > 6 && (
                        <div className="section-footer">
                            <button className="btn btn-primary" onClick={() => { try { setPage && setPage('laptops' as Page); } catch { }; try { navigate('/laptops'); } catch { } }}>Lihat Semua Produk</button>
                        </div>
                    )}
                </div>
            </section>

            {blogPosts && blogPosts.length > 0 && (
                <BlogSection blogPosts={blogPosts} setPage={setPage} onViewDetail={onViewBlogDetail} isLoading={isLoading} />
            )}
        </>
    );
};
