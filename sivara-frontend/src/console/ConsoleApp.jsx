import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { ConsoleAuthProvider } from './contexts/ConsoleAuthContext';
import consoleRouter from './routes/consoleRoutes';

export default function ConsoleApp() {
  return (
    <ConsoleAuthProvider>
      <RouterProvider router={consoleRouter} />
    </ConsoleAuthProvider>
  );
}

