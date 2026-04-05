import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navigation } from './components/Navigation';
import { Dashboard } from './pages/Dashboard';
import { BrandPage } from './pages/Brand';
import { ContentPage } from './pages/Content';
import { AdsPage } from './pages/Ads';
import { SentimentPage } from './pages/Sentiment';
import { CalendarPage } from './pages/Calendar';
import { RepurposePage } from './pages/Repurpose';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/brand" element={<BrandPage />} />
            <Route path="/content" element={<ContentPage />} />
            <Route path="/ads" element={<AdsPage />} />
            <Route path="/sentiment" element={<SentimentPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/repurpose" element={<RepurposePage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
