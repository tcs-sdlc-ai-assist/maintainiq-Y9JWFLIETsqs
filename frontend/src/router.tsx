import React, { Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { LoadingSpinner } from './components/common/LoadingSpinner';

// ── Lazy page imports ───────────────────────────────────────────────────────

const LoginPage = React.lazy(() => import('./pages/LoginPage'));
const DashboardPage = React.lazy(() => import('./pages/DashboardPage'));
const WorkOrderListPage = React.lazy(() => import('./pages/workorders/WorkOrderListPage'));
const WorkOrderCreatePage = React.lazy(() => import('./pages/workorders/WorkOrderCreatePage'));
const WorkOrderDetailPage = React.lazy(() => import('./pages/workorders/WorkOrderDetailPage'));
const TechnicianUpdatePage = React.lazy(() => import('./pages/workorders/TechnicianUpdatePage'));
const AssetListPage = React.lazy(() => import('./pages/assets/AssetListPage'));
const AssetFormPage = React.lazy(() => import('./pages/assets/AssetFormPage'));
const AssetDetailPage = React.lazy(() => import('./pages/assets/AssetDetailPage'));
const AssetImportPage = React.lazy(() => import('./pages/assets/AssetImportPage'));
const LocationListPage = React.lazy(() => import('./pages/locations/LocationListPage'));
const LocationFormPage = React.lazy(() => import('./pages/locations/LocationFormPage'));
const PMScheduleListPage = React.lazy(() => import('./pages/pm/PMScheduleListPage'));
const PMScheduleFormPage = React.lazy(() => import('./pages/pm/PMScheduleFormPage'));
const ChecklistListPage = React.lazy(() => import('./pages/checklists/ChecklistListPage'));
const ChecklistFormPage = React.lazy(() => import('./pages/checklists/ChecklistFormPage'));
const ReportsPage = React.lazy(() => import('./pages/reports/ReportsPage'));
const AuditLogPage = React.lazy(() => import('./pages/admin/AuditLogPage'));
const UserManagementPage = React.lazy(() => import('./pages/admin/UserManagementPage'));

// ── Suspense wrapper ────────────────────────────────────────────────────────

const SuspenseWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Suspense
    fallback={
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    }
  >
    {children}
  </Suspense>
);

// ── Router ──────────────────────────────────────────────────────────────────

export const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <SuspenseWrapper>
        <LoginPage />
      </SuspenseWrapper>
    ),
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <Layout />,
        children: [
          {
            index: true,
            element: (
              <SuspenseWrapper>
                <DashboardPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'work-orders',
            element: (
              <SuspenseWrapper>
                <WorkOrderListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'work-orders/new',
            element: (
              <SuspenseWrapper>
                <WorkOrderCreatePage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'work-orders/:id',
            element: (
              <SuspenseWrapper>
                <WorkOrderDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'work-orders/:id/update',
            element: (
              <SuspenseWrapper>
                <TechnicianUpdatePage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'assets',
            element: (
              <SuspenseWrapper>
                <AssetListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'assets/new',
            element: (
              <SuspenseWrapper>
                <AssetFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'assets/:id',
            element: (
              <SuspenseWrapper>
                <AssetDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'assets/:id/edit',
            element: (
              <SuspenseWrapper>
                <AssetFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'assets/import',
            element: (
              <SuspenseWrapper>
                <AssetImportPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'locations',
            element: (
              <SuspenseWrapper>
                <LocationListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'locations/new',
            element: (
              <SuspenseWrapper>
                <LocationFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'locations/:id/edit',
            element: (
              <SuspenseWrapper>
                <LocationFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'pm-schedules',
            element: (
              <SuspenseWrapper>
                <PMScheduleListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'pm-schedules/new',
            element: (
              <SuspenseWrapper>
                <PMScheduleFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'pm-schedules/:id/edit',
            element: (
              <SuspenseWrapper>
                <PMScheduleFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'checklists',
            element: (
              <SuspenseWrapper>
                <ChecklistListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'checklists/new',
            element: (
              <SuspenseWrapper>
                <ChecklistFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'checklists/:id/edit',
            element: (
              <SuspenseWrapper>
                <ChecklistFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'reports',
            element: (
              <SuspenseWrapper>
                <ReportsPage />
              </SuspenseWrapper>
            ),
          },
          {
            element: <ProtectedRoute allowedRoles={['ADMIN']} />,
            children: [
              {
                path: 'admin/audit',
                element: (
                  <SuspenseWrapper>
                    <AuditLogPage />
                  </SuspenseWrapper>
                ),
              },
              {
                path: 'admin/users',
                element: (
                  <SuspenseWrapper>
                    <UserManagementPage />
                  </SuspenseWrapper>
                ),
              },
            ],
          },
        ],
      },
    ],
  },
]);
