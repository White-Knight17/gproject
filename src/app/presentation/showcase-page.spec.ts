import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from '../app';
import { routes } from '../app.routes';
import { REVEAL_PENDING_CLASS } from './reveal.directive';

describe('G-Music page', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.lang = 'en';
  });

  async function render(): Promise<HTMLElement> {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/apps/g-music');
    await fixture.whenStable();
    fixture.detectChanges();

    return fixture.nativeElement as HTMLElement;
  }

  it('renders exactly one h1 for the whole page', async () => {
    const host = await render();

    expect(host.querySelectorAll('h1').length).toBe(1);
  });

  it('composes the landmarks and the section anchors the page navigation points at', async () => {
    const host = await render();

    expect(host.querySelector('header')).not.toBeNull();
    expect(host.querySelector('main#main')).not.toBeNull();
    expect(host.querySelector('footer')).not.toBeNull();

    for (const id of ['specimen', 'programme', 'windows', 'acts', 'contact']) {
      expect(host.querySelector(`#${id}`)).not.toBeNull();
    }
  });

  it('offers the in-page navigation only where those sections exist', async () => {
    const host = await render();
    const nav = host.querySelector('main#main nav');

    expect(nav?.getAttribute('aria-label')).toBe('Sections');
    expect(nav?.querySelectorAll('a[href^="#"]').length).toBe(4);
  });

  it('links the skip link at the main landmark', async () => {
    const host = await render();
    const skip = host.querySelector('a[href="#main"]');

    expect(skip?.textContent?.trim()).toBe('Skip to the content');
  });

  it('never renders the retired "G Desktop" brand', async () => {
    const host = await render();

    expect(host.textContent).not.toContain('G Desktop');
  });

  it('keeps every block visible when IntersectionObserver is unavailable', async () => {
    const host = await render();

    expect(host.querySelectorAll(`.${REVEAL_PENDING_CLASS}`).length).toBe(0);
  });
});
