import { Routes } from '@angular/router';
import { LayoutComponent } from '../app/core/layout/layout.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login', // Here we specify the full path
    loadChildren: () =>
      import('./feature/auth/login.routes').then((m) => m.default),
  },
  {
    path: '',
    component: LayoutComponent,
    children: [
         {
        path: 'dashboard',
        // canActivate: [authGuard],
        // data: { permission: '/dashboard/dashboard' },
        loadChildren: () =>
          import('./feature/component/dashboard/dashboard.routes').then(
            (m) => m.DASHBOARD_ROUTES
          ),
      },
          {
        path: 'routing-configuration',
        // canActivate: [authGuard],
        // data: { permission: '/dashboard/dashboard' },
        loadChildren: () =>
          import('./feature/component/routing configuration/routingconfiguration.routes').then(
            (m) => m.ROUTINGCONFIGURATION_ROUTES
          ),
      },
  {
        path: 'cache-management',
        // canActivate: [authGuard],
        // data: { permission: '/dashboard/dashboard' },
        loadChildren: () =>
          import('./feature/component/cache management/cache-management/cachemanagement.routes').then(
            (m) => m.CASHEMANAGEMENT_ROUTES
          ),
      },
 {
        path: 'subscriber-management',
        // canActivate: [authGuard],
        // data: { permission: '/dashboard/dashboard' },
        loadChildren: () =>
          import('./feature/component/subscriber management/subscribermanagement.routes').then(
            (m) => m.SUBSCRIBERMANAGEMENT_ROUTES
          ),
      },
{
        path: 'hlr-configuration',
        // canActivate: [authGuard],
        // data: { permission: '/dashboard/dashboard' },
        loadChildren: () =>
          import('./feature/component/HLR configuration/hlrconfiguration.routes').then(
            (m) => m.HLRCONFIGURATION_ROUTES
          ),
      },
{
        path: 'hlr-configuration',
        // canActivate: [authGuard],
        // data: { permission: '/dashboard/dashboard' },
        loadChildren: () =>
          import('./feature/component/HLR configuration/hlrconfiguration.routes').then(
            (m) => m.HLRCONFIGURATION_ROUTES
          ),
      },
{
        path: 'policy-rules',
        // canActivate: [authGuard],
        // data: { permission: '/dashboard/dashboard' },
        loadChildren: () =>
          import('./feature/component/Policy rules/policyrules.routes').then(
            (m) => m.POLICYRULES_ROUTES
          ),
      },
{
        path: 'alarm-configuration',
        // canActivate: [authGuard],
        // data: { permission: '/dashboard/dashboard' },
        loadChildren: () =>
          import('./feature/component/Alarm configuration/alarmconfiguration.routes').then(
            (m) => m.ALARMCONFIGURATION_ROUTES
          ),
      },
      {
        path: 'system-logs',
        // canActivate: [authGuard],
        // data: { permission: '/dashboard/dashboard' },
        loadChildren: () =>
          import('./feature/component/System logs/system-logs/systemlogs.routes').then(
            (m) => m.SYSTEMLOGS_ROUTES
          ),
      },
        {
        path: 'backup-restore',
        // canActivate: [authGuard],
        // data: { permission: '/dashboard/dashboard' },
        loadChildren: () =>
          import('./feature/component/Backup & Restore/backuprestore.routes').then(
            (m) => m.BACKUPRESTORE_ROUTES
          ),
      },

      
      {
        path: 'accessmanagement',
        // canActivate: [authGuard],
        // data: { permission: '/access-management' },
        loadChildren: () =>
          import(
            './feature/component/accessmanagement/accessmanagement.routes'
          ).then((m) => m.ACCESS_MANAGEMENT_ROUTES),
      },
    ],
  },
];
