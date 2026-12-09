import { Routes } from '@angular/router';

/**
 * One route per screen, plus a single panel for now: the ecosystem is not
 * ready to present, so every address lands on the G-Music showcase instead
 * of a portfolio the owner cannot back yet. Nothing is deleted — the
 * portfolio home and the profile page stay in the tree, and they can come
 * back as real routes the day the ecosystem exists.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'apps/g-music' },
  { path: 'about', pathMatch: 'full', redirectTo: 'apps/g-music' },
  {
    path: 'apps/:slug',
    loadComponent: () =>
      import('./presentation/app-detail/app-detail').then((module) => module.AppDetail),
  },
  { path: '**', redirectTo: 'apps/g-music' },
];
