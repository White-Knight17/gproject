import { Routes } from '@angular/router';

/**
 * One route per screen: the portfolio home, one page per program, and an
 * unknown address that lands back on the home screen instead of a blank shell.
 *
 * The home and the program page are lazily loaded, so adding a program is a
 * catalog entry and never a change to an existing page.
 */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./presentation/portfolio-home/portfolio-home').then(
        (module) => module.PortfolioHome,
      ),
  },
  {
    path: 'apps/:slug',
    loadComponent: () =>
      import('./presentation/app-detail/app-detail').then((module) => module.AppDetail),
  },
  { path: '**', redirectTo: '' },
];
