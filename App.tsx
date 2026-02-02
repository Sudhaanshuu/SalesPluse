import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import LeadListPage from './pages/LeadListPage';
import LeadAnalyticsPage from './pages/LeadAnalyticsPage';
import CampaignBuilderPage from './pages/CampaignBuilderPage';
import CampaignResultsPage from './pages/CampaignResultsPage';
import LeadDrawer from './components/LeadDrawer';

const App: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <Router>
      <div className="flex h-screen bg-gray-50">
        <Sidebar isOpen={isSidebarOpen} toggle={() => setIsSidebarOpen(!isSidebarOpen)} />
        
        <main 
            className={`flex-1 p-8 overflow-y-auto h-screen relative transition-all duration-300 ease-in-out ${
                isSidebarOpen ? 'ml-64' : 'ml-20'
            }`}
        >
          <div className="max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<Navigate to="/leads" replace />} />
              <Route path="/leads" element={<LeadListPage />} />
              <Route path="/analytics" element={<LeadAnalyticsPage />} />
              <Route path="/campaigns" element={<CampaignBuilderPage />} />
              <Route path="/campaign-results" element={<CampaignResultsPage />} />
              <Route path="*" element={<Navigate to="/leads" replace />} />
            </Routes>
          </div>
        </main>

        {/* Global Drawer Component */}
        <LeadDrawer />
      </div>
    </Router>
  );
};

export default App;