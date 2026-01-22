import { BlogPost } from './types';

// Simple slugify helper
const slugify = (input: string) => {
  return input.toString().toLowerCase()
    .normalize('NFKD') // separate diacritics
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 80);
};

// Hero slides are now managed via app settings in Supabase
export const heroSlides = [
  { id: 1, title: 'Laptop Second Berkualitas', subtitle: 'Temukan laptop impian Anda dengan harga terbaik.', imageUrl: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=2070&auto=format&fit=crop' },
  { id: 2, title: 'Garansi & Terpercaya', subtitle: 'Setiap laptop kami cek dan bergaransi.', imageUrl: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?q=80&w=2070&auto=format&fit=crop' },
  { id: 3, title: 'Beragam Pilihan', subtitle: 'Dari ultrabook hingga gaming laptop tersedia.', imageUrl: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?q=80&w=2070&auto=format&fit=crop' }
];

const _blogPosts: BlogPost[] = [
  { id: 1, title: 'Tips Memilih Laptop Second yang Tepat', imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=2070&auto=format&fit=crop', category: 'Tips', author: 'Admin', date: '15 Jul 2024', content: 'Membeli laptop second bisa menjadi pilihan cerdas untuk menghemat budget. Berikut adalah tips untuk memilih laptop second yang tepat:\n\n1. Cek Kondisi Fisik: Periksa body laptop, engsel, keyboard, dan layar dari goresan atau kerusakan.\n\n2. Cek Performa: Pastikan laptop tidak lemot, cek RAM dan storage yang tersedia.\n\n3. Cek Baterai: Baterai adalah komponen yang sering bermasalah pada laptop second. Cek health baterai.\n\n4. Cek Garansi: Pastikan penjual memberikan garansi minimal 1 bulan.\n\n5. Sesuaikan dengan Kebutuhan: Jangan tergiur spek tinggi jika tidak sesuai kebutuhan Anda.' },
  { id: 2, title: 'Laptop Terbaik untuk Kerja dari Rumah', imageUrl: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?q=80&w=2070&auto=format&fit=crop', category: 'Review', author: 'Admin', date: '12 Jul 2024', content: 'Work from home sudah menjadi kebiasaan baru. Berikut rekomendasi laptop yang cocok untuk WFH:\n\n1. MacBook Air M1/M2 - Performa kencang, baterai tahan lama, cocok untuk produktivitas.\n\n2. Lenovo ThinkPad X1 Carbon - Build quality premium, keyboard nyaman, cocok untuk pekerja kantoran.\n\n3. ASUS ZenBook - Desain tipis ringan, layar bagus, harga relatif terjangkau.\n\n4. HP EliteBook - Tahan banting, fitur keamanan lengkap, cocok untuk profesional.\n\nSemua laptop di atas tersedia dalam kondisi second dengan harga lebih terjangkau di toko kami.' },
  { id: 3, title: 'Cara Merawat Laptop Agar Awet', imageUrl: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?q=80&w=2070&auto=format&fit=crop', category: 'Tips', author: 'Admin', date: '10 Jul 2024', content: 'Laptop bisa awet bertahun-tahun jika dirawat dengan baik. Berikut tips merawat laptop:\n\n1. Bersihkan Secara Rutin: Bersihkan keyboard dan layar dengan kain microfiber.\n\n2. Jangan Overcharge: Cabut charger setelah baterai penuh untuk menjaga kesehatan baterai.\n\n3. Gunakan Cooling Pad: Mencegah overheat yang bisa merusak komponen.\n\n4. Update Software: Selalu update OS dan driver untuk performa optimal.\n\n5. Backup Data: Selalu backup data penting untuk menghindari kehilangan data.' },
];

export const blogPosts: BlogPost[] = _blogPosts.map(p => ({ ...p, slug: `${p.id}-${slugify(p.title)}` }));