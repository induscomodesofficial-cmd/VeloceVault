import React, { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './lib/theme';
import { AuthProvider } from './hooks/useAuth';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { VehicleDetailPage } from './pages/VehicleDetailPage';
import { ComparePage } from './pages/ComparePage';
import { GaragePage } from './pages/GaragePage';
import { AuthPage } from './pages/AuthPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';

export default function App() {
  const [activeVehicle, setActiveVehicle] = useState(null);

  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route
                  path="/vehicle/:slug"
                  element={<VehicleDetailPage onSelectVehicle={setActiveVehicle} />}
                />
                <Route path="/compare" element={<ComparePage />} />
                <Route
                  path="/garage"
                  element={
                    <ProtectedRoute>
                      <GaragePage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
              </Routes>
            </main>
            <Footer />
            <AIAssistantDrawer activeVehicle={activeVehicle} />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}