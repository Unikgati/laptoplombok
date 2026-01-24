import React, { useState, useEffect, createContext, useContext, useRef } from 'react';

interface Laptop {
  id: number;
  inStock?: boolean;
}

type WishlistContextType = {
  wishlist: number[];
  addToWishlist: (id: number) => void;
  removeFromWishlist: (id: number) => void;
  isInWishlist: (id: number) => boolean;
  cleanupStaleIds: (laptops: Laptop[]) => void;
  getInStockWishlistCount: () => number;
  inStockCount: number;
};
const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider = ({ children }: React.PropsWithChildren<{}>) => {
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [inStockCount, setInStockCount] = useState<number>(0);
  const laptopsRef = useRef<Laptop[]>([]);

  useEffect(() => {
    try {
      const storedWishlist = localStorage.getItem('wishlist');
      if (storedWishlist) {
        setWishlist(JSON.parse(storedWishlist));
      }
    } catch (error) {
      console.error("Failed to parse wishlist from localStorage", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    // Recalculate in-stock count when wishlist changes
    if (laptopsRef.current.length > 0) {
      const validInStockIds = new Set(
        laptopsRef.current.filter(l => l.inStock !== false).map(l => l.id)
      );
      setInStockCount(wishlist.filter(id => validInStockIds.has(id)).length);
    }
  }, [wishlist]);

  const addToWishlist = (id: number) => {
    setWishlist((prev) => [...prev, id]);
  };

  const removeFromWishlist = (id: number) => {
    setWishlist((prev) => prev.filter((itemId) => itemId !== id));
  };

  const isInWishlist = (id: number) => {
    return wishlist.includes(id);
  };

  // Clean up wishlist IDs that are no longer in-stock and store laptops reference
  const cleanupStaleIds = (laptops: Laptop[]) => {
    laptopsRef.current = laptops;
    const validInStockIds = new Set(
      laptops.filter(l => l.inStock !== false).map(l => l.id)
    );
    setWishlist((prev) => {
      const cleaned = prev.filter((id) => validInStockIds.has(id));
      // Update in-stock count
      setInStockCount(cleaned.length);
      if (cleaned.length !== prev.length) {
        return cleaned;
      }
      return prev;
    });
  };

  // Get count of wishlist items that are in-stock (for header display)
  const getInStockWishlistCount = () => {
    return inStockCount;
  };

  return (
    <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, isInWishlist, cleanupStaleIds, getInStockWishlistCount, inStockCount }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
