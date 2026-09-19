// ==============================|| SIVARA LMS — ACADEMIC YEAR CONTEXT & ONBOARDING PROVIDER ||============================== //

import PropTypes from 'prop-types';
import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { getActiveAcademicYearApi } from 'api/adminAcademic';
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
      return;
    }

    try {
      setIsLoading(true);
      const res = await getActiveAcademicYearApi();
      const yearData = res?.data !== undefined ? res.data : res;

      if (yearData && yearData.id) {
        setActiveAcademicYear(yearData);
        setIsOnboardingOpen(false);
      } else {
        setActiveAcademicYear(null);
        // Only automatically pop open onboarding modal for administrators
        if (isAdmin) {
          setIsOnboardingOpen(true);
        }
      }
    } catch (err) {
      console.warn('[AcademicYearProvider] Could not load active academic year:', err?.message);
      setActiveAcademicYear(null);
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
      if (event?.detail) {
        setActiveAcademicYear(event.detail);
      } else {
        fetchActiveYear();
      }
    };

    window.addEventListener(ACADEMIC_YEAR_EVENTS.UPDATED, handleGlobalUpdate);
    return () => {
      window.removeEventListener(ACADEMIC_YEAR_EVENTS.UPDATED, handleGlobalUpdate);
    };
  }, [fetchActiveYear]);

  // Handle successful onboarding setup
  const handleOnboardingSuccess = (newYear) => {
    setActiveAcademicYear(newYear);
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
      refreshActiveAcademicYear: fetchActiveYear
    }),
    [activeAcademicYear, isLoading, isOnboardingOpen, fetchActiveYear]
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
      openOnboardingModal: () => {},
      closeOnboardingModal: () => {},
      refreshActiveAcademicYear: () => {}
    };
  }
  return context;
}

export default AcademicYearContext;

