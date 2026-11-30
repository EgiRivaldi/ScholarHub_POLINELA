import { createContext, useContext } from 'react';

export const PublicSearchContext = createContext(null);

export function usePublicSearch() {
  const ctx = useContext(PublicSearchContext);
  if (!ctx) {
    return {
      searchQuery: '',
      setSearchQuery: () => {},
      submitSearchToHome: () => {},
      publicScholarships: [],
      setPublicScholarships: () => {},
      searchResetCounter: 0,
    };
  }
  return ctx;
}
