import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { RootLayout } from '@/layouts/RootLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { GuestRoute } from '@/components/GuestRoute';
import { AdminRoute } from '@/components/AdminRoute';

import { HomePage } from '@/features/home/HomePage';
import { ExplorePage } from '@/features/explore/ExplorePage';
import { SearchPage } from '@/features/search/SearchPage';
import { WatchPage } from '@/features/watch/WatchPage';
import { ChannelProfilePage } from '@/features/channel/ChannelProfilePage';
import { SubscriptionsPage } from '@/features/subscriptions/SubscriptionsPage';
import { WatchHistoryPage } from '@/features/library/WatchHistoryPage';
import { MyListPage } from '@/features/library/MyListPage';
import { StudioDashboardPage } from '@/features/studio/StudioDashboardPage';
import { AdminDashboardPage } from '@/features/admin/AdminDashboardPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Guest Authentication Routes */}
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        }
      />

      {/* Main App Layout */}
      <Route path="/" element={<RootLayout />}>
        {/* Public Browsing & Discovery */}
        <Route index element={<HomePage />} />
        <Route path="explore" element={<ExplorePage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="watch/:videoId" element={<WatchPage />} />
        <Route path="channel/:channelId" element={<ChannelProfilePage />} />

        {/* Authenticated Protected Routes */}
        <Route
          path="subscriptions"
          element={
            <ProtectedRoute>
              <SubscriptionsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="library/history"
          element={
            <ProtectedRoute>
              <WatchHistoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="mylist"
          element={
            <ProtectedRoute>
              <MyListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="studio"
          element={
            <ProtectedRoute>
              <StudioDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        {/* Restricted Admin RBAC Route */}
        <Route
          path="admin"
          element={
            <AdminRoute>
              <AdminDashboardPage />
            </AdminRoute>
          }
        />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};
