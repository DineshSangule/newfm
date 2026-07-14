import { Routes, CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

// Mock authentication guard
const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const isAuth = !!localStorage.getItem('token');
  if (!isAuth) {
    router.navigate(['/login']);
    return false;
  }
  return true;
};

// Login page guard to redirect active sessions back to dashboard
const loginGuard: CanActivateFn = () => {
  const router = inject(Router);
  const isAuth = !!localStorage.getItem('token');
  if (isAuth) {
    router.navigate(['/devices']);
    return false;
  }
  return true;
};

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent),
    canActivate: [loginGuard]
  },
  {
    path: '',
    loadComponent: () => import('./components/layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'devices',
        loadComponent: () => import('./components/devices/devices.component').then(m => m.DevicesComponent)
      },
      {
        path: 'devices/:deviceId',
        loadComponent: () => import('./components/device-details/device-details.component').then(m => m.DeviceDetailsComponent)
      },
      {
        path: 'reports',
        loadComponent: () => import('./components/reports/reports.component').then(m => m.ReportsComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./components/profile/profile.component').then(m => m.ProfileComponent)
      },
      {
        path: '',
        redirectTo: 'devices',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
