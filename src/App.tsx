import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CivicProvider } from './context/CivicContext';

import { SplashScreen } from './screens/SplashScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { AuthScreen } from './screens/AuthScreen';
import { HomeScreen } from './screens/HomeScreen';
import { CaptureIssueScreen } from './screens/CaptureIssueScreen';
import { AIAnalysisScreen } from './screens/AIAnalysisScreen';
import { LocationIntelligenceScreen } from './screens/LocationIntelligenceScreen';
import { DuplicateDetectionScreen } from './screens/DuplicateDetectionScreen';
import { ReviewSubmitScreen } from './screens/ReviewSubmitScreen';
import { SubmissionSuccessScreen } from './screens/SubmissionSuccessScreen';
import { MyReportsScreen } from './screens/MyReportsScreen';
import { ReportDetailScreen } from './screens/ReportDetailScreen';
import { ExploreCityScreen } from './screens/ExploreCityScreen';
import { AIIntelligenceScreen } from './screens/AIIntelligenceScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { ProfileSettingsScreen } from './screens/ProfileSettingsScreen';

export const App: React.FC = () => {
  return (
    <CivicProvider>
      <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/" element={<Navigate to="/splash" replace />} />
          <Route path="/splash" element={<SplashScreen />} />
          <Route path="/onboarding" element={<OnboardingScreen />} />
          <Route path="/auth" element={<AuthScreen />} />

          {/* Main 5 Bottom-Nav Tabs */}
          <Route path="/home" element={<HomeScreen />} />
          <Route path="/explore" element={<ExploreCityScreen />} />
          <Route path="/reports" element={<MyReportsScreen />} />
          <Route path="/reports/:id" element={<ReportDetailScreen />} />
          <Route path="/ai" element={<AIIntelligenceScreen />} />
          <Route path="/profile" element={<ProfileSettingsScreen />} />

          {/* Notifications */}
          <Route path="/notifications" element={<NotificationsScreen />} />

          {/* End-to-End Civic Reporting Journey */}
          <Route path="/report/capture" element={<CaptureIssueScreen />} />
          <Route path="/report/analysis" element={<AIAnalysisScreen />} />
          <Route path="/report/location" element={<LocationIntelligenceScreen />} />
          <Route path="/report/duplicates" element={<DuplicateDetectionScreen />} />
          <Route path="/report/review" element={<ReviewSubmitScreen />} />
          <Route path="/report/success/:id" element={<SubmissionSuccessScreen />} />

          <Route path="*" element={<Navigate to="/splash" replace />} />
        </Routes>
      </HashRouter>
    </CivicProvider>
  );
};

export default App;
