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
        path: 'summarys',
        canActivate: [authGuard],
        data: { permission: '/summarys/summary' },
        loadChildren: () =>
          import('./feature/component/summaryDashboard/summary.routes').then(
            (m) => m.SUMMARY_ROUTES
          ),
      },
      {
        path: 'access',
        canActivate: [authGuard],
        data: { permission: '/access-management' },
        loadChildren: () =>
          import(
            './feature/component/accessmanagement/accessmanagement.routes'
          ).then((m) => m.ACCESS_MANAGEMENT_ROUTES),
      },
    ],
  },
];
