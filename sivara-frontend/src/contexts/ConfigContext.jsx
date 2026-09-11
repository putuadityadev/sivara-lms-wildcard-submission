import PropTypes from 'prop-types';
import { createContext, useMemo } from 'react';

// project imports
import config from 'config';
import { useLocalStorage } from 'hooks/useLocalStorage';

// ==============================|| CONFIG CONTEXT ||============================== //

export const ConfigContext = createContext(undefined);

// ==============================|| CONFIG PROVIDER ||============================== //

export function ConfigProvider({ children }) {
  const { state, setState, setField, resetState } = useLocalStorage('sivara-config', config);

  // Normalize legacy 24px borderRadius to sleek modern 12px
  const normalizedState = useMemo(() => {
    if (state && (state.borderRadius === 24 || !state.borderRadius || state.borderRadius > 16)) {
      return { ...state, borderRadius: config.borderRadius || 12 };
    }
    return state;
  }, [state]);

  const memoizedValue = useMemo(
    () => ({ state: normalizedState, setState, setField, resetState }),
    [normalizedState, setField, setState, resetState]
  );

  return <ConfigContext.Provider value={memoizedValue}>{children}</ConfigContext.Provider>;
}

ConfigProvider.propTypes = { children: PropTypes.node };
