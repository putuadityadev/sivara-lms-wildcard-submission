import { RouterProvider } from 'react-router-dom';

// routing
import router from 'routes';

// project imports
import NavigationScroll from 'layout/NavigationScroll';
import ThemeCustomization from 'themes';
import { AuthProvider } from 'contexts/AuthContext';
import { SchoolProvider } from 'contexts/SchoolContext';

// ==============================|| SIVARA LMS — ROOT APP ||============================== //

export default function App() {
  return (
    <ThemeCustomization>
      <NavigationScroll>
        <SchoolProvider>
          <AuthProvider>
            <RouterProvider router={router} />
          </AuthProvider>
        </SchoolProvider>
      </NavigationScroll>
    </ThemeCustomization>
  );
}
