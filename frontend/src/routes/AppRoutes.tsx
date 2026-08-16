import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { RootLayout } from '@/layouts/RootLayout';
import { HomePage } from '@/features/home/HomePage';
import { ExplorePage } from '@/features/explore/ExplorePage';
import { SubscriptionsPage } from '@/features/subscriptions/SubscriptionsPage';
import { WatchHistoryPage } from '@/features/library/WatchHistoryPage';
import { MyListPage } from '@/features/library/MyListPage';
import { StudioDashboardPage } from '@/features/studio/StudioDashboardPage';
import { SettingsPage } from '@/features/settings/SettingsPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="explore" element={<ExplorePage />} />
        <Route path="subscriptions" element={<SubscriptionsPage />} />
        <Route path="library/history" element={<WatchHistoryPage />} />
        <Route path="mylist" element={<MyListPage />} />
        <Route path="studio" element={<StudioDashboardPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};
