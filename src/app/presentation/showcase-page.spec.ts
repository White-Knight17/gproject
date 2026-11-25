import { TestBed } from '@angular/core/testing';
import { App } from '../app';
import { REVEAL_PENDING_CLASS } from './reveal.directive';

describe('Showcase page', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({ imports: [App] });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.lang = 'en';
  });

  function render(): HTMLElement {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders exactly one h1 for the whole page', () => {
    const host = render();

    expect(host.querySelectorAll('h1').length).toBe(1);
  });

  it('composes the landmarks and the section anchors the navigation points at', () => {
    const host = render();

    expect(host.querySelector('header')).not.toBeNull();
    expect(host.querySelector('main#main')).not.toBeNull();
    expect(host.querySelector('footer')).not.toBeNull();

    for (const id of ['specimen', 'programme', 'windows', 'acts', 'contact']) {
      expect(host.querySelector(`#${id}`)).not.toBeNull();
    }
  });

  it('links the skip link at the main landmark', () => {
    const host = render();
    const skip = host.querySelector('a[href="#main"]');

    expect(skip?.textContent?.trim()).toBe('Skip to the programme');
  });

  it('never renders the retired "G Desktop" brand', () => {
    const host = render();

    expect(host.textContent).not.toContain('G Desktop');
  });

  it('keeps every block visible when IntersectionObserver is unavailable', () => {
    const host = render();

    expect(host.querySelectorAll(`.${REVEAL_PENDING_CLASS}`).length).toBe(0);
  });
});
