import PropTypes from 'prop-types';
import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { getPublicSchoolSettingsApi } from '../api/adminSettings';

const SchoolContext = createContext(null);

export function SchoolProvider({ children }) {
  const [schoolProfile, setSchoolProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await getPublicSchoolSettingsApi();
      const profile = res?.data || res;
      if (profile && typeof profile === 'object' && (profile.schoolName || profile.logoUrl)) {
        setSchoolProfile(profile);
      }
      setError(null);
    } catch (err) {
      console.warn('Failed to load public school profile:', err?.message);
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateSchoolProfile = useCallback((newData) => {
    setSchoolProfile((prev) => ({
      ...(prev || {}),
      ...newData,
    }));
  }, []);

  const value = useMemo(
    () => ({
      schoolProfile,
      isLoading,
      error,
      refreshSchoolProfile: fetchProfile,
      updateSchoolProfile,
    }),
    [schoolProfile, isLoading, error, fetchProfile, updateSchoolProfile]
  );

  return <SchoolContext.Provider value={value}>{children}</SchoolContext.Provider>;
}

SchoolProvider.propTypes = {
  children: PropTypes.node,
};

export function useSchoolProfile() {
  const context = useContext(SchoolContext);
  if (!context) {
    return {
      schoolProfile: null,
      isLoading: false,
      error: null,
      refreshSchoolProfile: () => {},
      updateSchoolProfile: () => {},
    };
  }
  return context;
}

export default SchoolContext;
