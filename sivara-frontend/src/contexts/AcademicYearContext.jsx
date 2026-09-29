// ==============================|| SIVARA LMS — ACADEMIC YEAR CONTEXT & ONBOARDING PROVIDER ||============================== //

import PropTypes from 'prop-types';
import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { getActiveAcademicYearApi } from 'api/adminAcademic';
import { ACADEMIC_YEAR_STORAGE_KEY } from 'api/httpClient';
import useAuth from 'hooks/useAuth';
import AcademicYearOnboardingModal from 'ui-component/onboarding/AcademicYearOnboardingModal';

export const AcademicYearContext = createContext(null);

export const ACADEMIC_YEAR_EVENTS = {
  UPDATED: 'sivara:academic-year-updated'
};

export function AcademicYearProvider({ children }) {
  const { user, role, isAuthenticated } = useAuth();

  const [activeAcademicYear, setActiveAcademicYear] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  // Check if current user is an Admin
  const isAdmin = role === 'admin' || user?.role === 'ADMIN' || user?.role === 'admin';

  // 1. Fetch active academic year
  const fetchActiveYear = useCallback(async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      localStorage.removeItem(ACADEMIC_YEAR_STORAGE_KEY);
      return;
    }

    try {
      setIsLoading(true);
      const res = await getActiveAcademicYearApi();
      let yearData = res?.data !== undefined ? res.data : res;
      if (yearData?.data && typeof yearData.data === 'object' && yearData.data.id) {
        yearData = yearData.data;
      }

      if (yearData && yearData.id) {
        setActiveAcademicYear(yearData);
        localStorage.setItem(ACADEMIC_YEAR_STORAGE_KEY, yearData.id);
        setIsOnboardingOpen(false);
      } else {
        setActiveAcademicYear(null);
        localStorage.removeItem(ACADEMIC_YEAR_STORAGE_KEY);
        // Only automatically pop open onboarding modal for administrators
        if (isAdmin) {
          setIsOnboardingOpen(true);
        }
      }
    } catch (err) {
      console.warn('[AcademicYearProvider] Could not load active academic year:', err?.message);
      setActiveAcademicYear(null);
      localStorage.removeItem(ACADEMIC_YEAR_STORAGE_KEY);
      if (isAdmin) {
        setIsOnboardingOpen(true);
      }
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, isAdmin]);

  useEffect(() => {
    fetchActiveYear();
  }, [fetchActiveYear]);

  // 2. Listen for global academic year update events
  useEffect(() => {
    const handleGlobalUpdate = (event) => {
      if (event?.detail && event.detail.id) {
        setActiveAcademicYear(event.detail);
        localStorage.setItem(ACADEMIC_YEAR_STORAGE_KEY, event.detail.id);
      } else {
        fetchActiveYear();
      }
    };

    window.addEventListener(ACADEMIC_YEAR_EVENTS.UPDATED, handleGlobalUpdate);
    return () => {
      window.removeEventListener(ACADEMIC_YEAR_EVENTS.UPDATED, handleGlobalUpdate);
    };
  }, [fetchActiveYear]);

  // Switch academic year (for viewing historical terms or activating new one)
  const switchAcademicYear = useCallback((targetYear) => {
    if (targetYear && targetYear.id) {
      setActiveAcademicYear(targetYear);
      localStorage.setItem(ACADEMIC_YEAR_STORAGE_KEY, targetYear.id);
      window.dispatchEvent(
        new CustomEvent(ACADEMIC_YEAR_EVENTS.UPDATED, { detail: targetYear })
      );
    }
  }, []);

  // Handle successful onboarding setup
  const handleOnboardingSuccess = (newYear) => {
    setActiveAcademicYear(newYear);
    if (newYear?.id) {
      localStorage.setItem(ACADEMIC_YEAR_STORAGE_KEY, newYear.id);
    }
    setIsOnboardingOpen(false);
    window.dispatchEvent(
      new CustomEvent(ACADEMIC_YEAR_EVENTS.UPDATED, { detail: newYear })
    );
  };

  const value = useMemo(
    () => ({
      activeAcademicYear,
      hasActiveYear: Boolean(activeAcademicYear?.id),
      isLoadingAcademicYear: isLoading,
      isOnboardingOpen,
      openOnboardingModal: () => setIsOnboardingOpen(true),
      closeOnboardingModal: () => setIsOnboardingOpen(false),
      refreshActiveAcademicYear: fetchActiveYear,
      switchAcademicYear,
    }),
    [activeAcademicYear, isLoading, isOnboardingOpen, fetchActiveYear, switchAcademicYear]
  );

  return (
    <AcademicYearContext.Provider value={value}>
      {children}
      {isAdmin && (
        <AcademicYearOnboardingModal
          open={isOnboardingOpen}
          onClose={() => setIsOnboardingOpen(false)}
          onSuccess={handleOnboardingSuccess}
        />
      )}
    </AcademicYearContext.Provider>
  );
}

AcademicYearProvider.propTypes = {
  children: PropTypes.node
};

export function useAcademicYear() {
  const context = useContext(AcademicYearContext);
  if (!context) {
    return {
      activeAcademicYear: null,
      hasActiveYear: false,
      isLoadingAcademicYear: false,
      isOnboardingOpen: false,
      openOnboardingModal: () => undefined,
      closeOnboardingModal: () => undefined,
      refreshActiveAcademicYear: async () => null
    };
  }
  return context;
}

export default AcademicYearContext;

