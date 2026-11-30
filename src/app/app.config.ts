import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    /**
     * Route transitions (S18): from the second navigation on, the Router runs the
     * route change inside `document.startViewTransition`, which is what lets the
     * shell keep its header, grain and footer still while the routed page turns
     * (the `page` name of `app.css`, animated by `src/styles.css`). The first
     * navigation is skipped on purpose: a cold load must not animate, it must
     * paint.
     */
    provideRouter(
      routes,
      withViewTransitions({ skipInitialTransition: true }),
      /**
       * A page turn starts at the top. Without this, navigating away from deep in the
       * home page lands mid-page on the next view.
       */
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
  ],
};
