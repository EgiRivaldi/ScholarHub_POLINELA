import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { getScholarships } from '@/services/api';
import { PublicSearchContext } from '@/hooks/usePublicSearch';

export default function PublicSearchProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') || '';

  const [searchQuery, setSearchQueryState] = useState(urlSearch);
  const [publicScholarships, setPublicScholarships] = useState([]);
  const [searchResetCounter, setSearchResetCounter] = useState(0);

  const [lastSyncedUrlSearch, setLastSyncedUrlSearch] = useState(urlSearch);
  if (urlSearch !== lastSyncedUrlSearch) {
    setLastSyncedUrlSearch(urlSearch);
    setSearchQueryState(urlSearch);
  }

  useEffect(() => {
    let active = true;
    getScholarships({ limit: 100 })
      .then((data) => {
        if (active && Array.isArray(data)) {
          setPublicScholarships(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const setSearchQuery = useCallback(
    (nextValue, options = {}) => {
      const val = typeof nextValue === 'string' ? nextValue : '';
      setSearchQueryState(val);

      if (options.clearFilters) {
        setSearchResetCounter((c) => c + 1);
      }

      if (location.pathname === '/') {
        const trimmed = val.trim();
        setLastSyncedUrlSearch(trimmed);
        if (trimmed) {
          setSearchParams({ search: trimmed }, { replace: true });
        } else {
          setSearchParams({}, { replace: true });
        }
      }
    },
    [location.pathname, setSearchParams]
  );

  const submitSearchToHome = useCallback(
    (rawValue) => {
      const val = (rawValue ?? searchQuery).trim();
      setSearchQueryState(val);
      setLastSyncedUrlSearch(val);
      setSearchResetCounter((c) => c + 1);

      const targetUrl = val ? `/?search=${encodeURIComponent(val)}` : '/';
      if (location.pathname !== '/') {
        navigate(targetUrl);
      } else if (val) {
        setSearchParams({ search: val }, { replace: true });
      } else {
        setSearchParams({}, { replace: true });
      }

      setTimeout(() => {
        const el = document.getElementById('daftar-beasiswa-panel');
        if (el) {
          const y = el.getBoundingClientRect().top + window.scrollY - 120;
          window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
        }
      }, 90);
    },
    [location.pathname, navigate, searchQuery, setSearchParams]
  );

  return (
    <PublicSearchContext.Provider
      value={{
        searchQuery,
        setSearchQuery,
        submitSearchToHome,
        publicScholarships,
        setPublicScholarships,
        searchResetCounter,
      }}
    >
      {children}
    </PublicSearchContext.Provider>
  );
}
