import './assets/css/App.css';
import { Routes, Route, Navigate } from 'react-router-dom'; // Xóa BrowserRouter
import AuthLayout from './layouts/auth';
import AdminLayout from './layouts/admin';
import RTLLayout from './layouts/rtl';
import { ChakraProvider } from '@chakra-ui/react';
import initialTheme from './theme/theme';
import { useState } from 'react';
import { ToastContainer } from 'react-toastify';
import { AuthProvider, useAuth } from 'contexts/AuthContext';
import LandingPage from 'views/landingPage/landing-page';

function AdminOnly({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/auth/sign-in" replace />;
}

export default function Main() {
  const [currentTheme, setCurrentTheme] = useState(initialTheme);

  return (
    <ChakraProvider theme={currentTheme}>
      <AuthProvider>
        <Routes>
          <Route path="auth/*" element={<AuthLayout />} />
          <Route
            path="admin/*"
            element={
              <AdminOnly><AdminLayout theme={currentTheme} setTheme={setCurrentTheme} /></AdminOnly>
            }
          />
          <Route
            path="rtl/*"
            element={
              <AdminOnly><RTLLayout theme={currentTheme} setTheme={setCurrentTheme} /></AdminOnly>
            }
          />
          {/* <Route path="/" element={<Navigate to="/auth/sign-in" replace />} /> */}
          <Route path="/" element={<Navigate to="/landing-page" replace />} />
          <Route path="/landing-page" element={<LandingPage />} />
        </Routes>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </AuthProvider>
    </ChakraProvider>
  );
}
