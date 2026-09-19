import React from 'react';
import { RouterProvider } from 'react-router-dom';

// routing
import router from 'routes';

// project imports
import NavigationScroll from 'layout/NavigationScroll';
import ThemeCustomization from 'themes';
import { AuthProvider } from 'contexts/AuthContext';
import { SchoolProvider } from 'contexts/SchoolContext';
import { AcademicYearProvider } from 'contexts/AcademicYearContext';
import { isConsoleSubdomain } from 'utils/subdomain';
import ConsoleApp from 'console/ConsoleApp';

// ==============================|| SIVARA LMS — ROOT APP ||============================== //

export default function App() {
  const isConsole = isConsoleSubdomain();

  if (isConsole) {
    return (
      <ThemeCustomization>
        <NavigationScroll>
          <ConsoleApp />
        </NavigationScroll>
      </ThemeCustomization>
    );
  }

  return (
    <ThemeCustomization>
      <NavigationScroll>
        <SchoolProvider>
          <AuthProvider>
            <AcademicYearProvider>
              <RouterProvider router={router} />
            </AcademicYearProvider>
          </AuthProvider>
        </SchoolProvider>
      </NavigationScroll>
    </ThemeCustomization>
  );
}
