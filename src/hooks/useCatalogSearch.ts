import { useState, useEffect, useRef, useMemo } from 'react';
import { Restaurant } from '../data/khabarData';
import {
  searchKhabarCatalog,
  DishSearchMatch,
  OutletSearchMatch,
  CatalogSearchResults,
} from '../utils/searchCatalog';

interface UseCatalogSearchOptions {
  query: string;
  restaurants: Restaurant[];
  onSelectDish: (match: DishSearchMatch) => void;
  onSelectOutlet?: (match: OutletSearchMatch) => void;
  onSelectRestaurant: (restaurant: Restaurant) => void;
  onSubmitFallback: () => void;
}

export function useCatalogSearch({
  query,
  restaurants,
  onSelectDish,
  onSelectOutlet,
  onSelectRestaurant,
  onSubmitFallback,
}: UseCatalogSearchOptions) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const results: CatalogSearchResults = useMemo(
    () => searchKhabarCatalog(restaurants, query),
    [restaurants, query]
  );

  const totalItems =
    results.dishes.length + results.outlets.length + results.restaurants.length;

  // Reset active highlight whenever query changes
  useEffect(() => {
    setActiveIndex(-1);
  }, [query]);

  // Close on outside click/touch
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const selectByIndex = (index: number): boolean => {
    if (index < 0 || index >= totalItems) return false;
    if (index < results.dishes.length) {
      onSelectDish(results.dishes[index]);
    } else if (index < results.dishes.length + results.outlets.length) {
      const outletMatch = results.outlets[index - results.dishes.length];
      if (onSelectOutlet) {
        onSelectOutlet(outletMatch);
      } else {
        onSelectRestaurant(outletMatch.restaurant);
      }
    } else {
      onSelectRestaurant(
        results.restaurants[index - results.dishes.length - results.outlets.length]
      );
    }
    setIsOpen(false);
    setActiveIndex(-1);
    return true;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && query.trim()) {
      setIsOpen(true);
    }

    if (totalItems === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % totalItems);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? totalItems - 1 : prev - 1));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    if (activeIndex >= 0 && selectByIndex(activeIndex)) {
      return;
    }
    if (totalItems === 0) {
      setIsOpen(true);
      return;
    }
    setIsOpen(false);
    setActiveIndex(-1);
    onSubmitFallback();
  };

  const handleSelectDish = (match: DishSearchMatch) => {
    setIsOpen(false);
    setActiveIndex(-1);
    onSelectDish(match);
  };

  const handleSelectOutlet = (match: OutletSearchMatch) => {
    setIsOpen(false);
    setActiveIndex(-1);
    if (onSelectOutlet) {
      onSelectOutlet(match);
    } else {
      onSelectRestaurant(match.restaurant);
    }
  };

  const handleSelectRestaurant = (restaurant: Restaurant) => {
    setIsOpen(false);
    setActiveIndex(-1);
    onSelectRestaurant(restaurant);
  };

  return {
    containerRef,
    isOpen,
    setIsOpen,
    results,
    activeIndex,
    setActiveIndex,
    handleKeyDown,
    handleSubmit,
    handleSelectDish,
    handleSelectOutlet,
    handleSelectRestaurant,
  };
}
