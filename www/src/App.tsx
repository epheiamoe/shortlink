import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './components/ThemeProvider';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { AdminPage } from './components/AdminPage';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/admin/*" element={<AdminPage />} />
        </Routes>
      </main>
    </ThemeProvider>
  );
};

export default App;
