import { Routes } from '@angular/router';

/**
 * One route per screen: the portfolio home, the profile page, one page per
 * program, and an unknown address that lands back on the home screen instead of
 * a blank shell.
 *
 * Every page is lazily loaded, so adding a program is a catalog entry and never
 * a change to an existing page. `/about` is declared before the wildcard so a
 * future program slug can never shadow the profile.
 */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./presentation/portfolio-home/portfolio-home').then((module) => module.PortfolioHome),
  },
  {
    path: 'about',
    pathMatch: 'full',
    loadComponent: () =>
      import('./presentation/about/about-page').then((module) => module.AboutPage),
  },
  {
    path: 'apps/:slug',
    loadComponent: () =>
      import('./presentation/app-detail/app-detail').then((module) => module.AppDetail),
  },
  { path: '**', redirectTo: '' },
];
