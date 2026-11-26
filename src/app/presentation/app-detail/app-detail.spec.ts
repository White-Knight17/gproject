import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, type ParamMap } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { LanguageService } from '../../application/language.service';
import { AppDetail } from './app-detail';

describe('AppDetail', () => {
  let routeParams: BehaviorSubject<ParamMap>;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.lang = 'en';

    routeParams = new BehaviorSubject(convertToParamMap({ slug: '' }));

    TestBed.configureTestingModule({
      imports: [AppDetail],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { paramMap: routeParams.asObservable() } },
      ],
    });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.lang = 'en';
  });

  function render(slug: string): {
    fixture: ReturnType<typeof TestBed.createComponent<AppDetail>>;
    host: HTMLElement;
  } {
    routeParams.next(convertToParamMap({ slug }));

    const fixture = TestBed.createComponent(AppDetail);
    fixture.detectChanges();

    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  /** The catalog decides which program is the reserved one; the test never guesses. */
  function renderUnannounced(): HTMLElement {
    const planned = TestBed.inject(LanguageService)
      .portfolioApps()
      .find((app) => !app.hasPage);

    return render(planned?.slug ?? 'missing').host;
  }

  it('hosts the preserved playbill composition on the G-Music route', () => {
    const { host } = render('g-music');

    expect(host.querySelector('main#main')).not.toBeNull();
    expect(host.querySelector('app-hero-emblem svg')).not.toBeNull();
    expect(host.querySelector('app-capability-ladder')).not.toBeNull();
    expect(host.querySelector('app-media-windows')).not.toBeNull();
    expect(host.querySelectorAll('h1').length).toBe(1);
  });

  it('names the routed program and its status in context', () => {
    const { host } = render('g-music');
    const language = TestBed.inject(LanguageService);
    const app = language.portfolioApps().find((entry) => entry.slug === 'g-music');
    const context = host.querySelector('.app-context');

    expect(context?.textContent).toContain(app?.name ?? 'missing');
    expect(context?.textContent).toContain(app?.statusLabel ?? 'missing');
  });

  it('offers a back link to the portfolio home', () => {
    const { host } = render('g-music');
    const copy = TestBed.inject(LanguageService).catalog.strings.portfolio;
    const back = host.querySelector('a.back');

    expect(back?.getAttribute('href')).toBe('/');
    expect(back?.textContent).toContain(copy.backHome.en);
  });

  it('shows an honest not-found state for a slug the suite does not know', () => {
    const { host } = render('does-not-exist');
    const copy = TestBed.inject(LanguageService).catalog.strings.portfolio.notFound;

    expect(host.querySelector('main#main')).not.toBeNull();
    expect(host.querySelector('h1')?.textContent).toContain(copy.title.en);
    expect(host.textContent).toContain(copy.body.en);
    expect(host.querySelector(`a[href="/"]`)).not.toBeNull();
    expect(host.querySelector('app-capability-ladder')).toBeNull();
    expect(host.querySelector('app-hero-emblem')).toBeNull();
  });

  it('does not present the unannounced program as a page', () => {
    const host = renderUnannounced();
    const copy = TestBed.inject(LanguageService).catalog.strings.portfolio;

    expect(host.textContent).toContain(copy.notAnnounced.en);
    expect(host.textContent).toContain(copy.notAnnouncedBody.en);
    expect(host.querySelector('app-hero-emblem')).toBeNull();
  });

  it('translates the unknown-slug state with the rest of the page', () => {
    const { fixture, host } = render('does-not-exist');
    const copy = TestBed.inject(LanguageService).catalog.strings.portfolio.notFound;
    const language = TestBed.inject(LanguageService);

    language.setLanguage('es');
    fixture.detectChanges();

    expect(host.querySelector('h1')?.textContent).toContain(copy.title.es);
    expect(host.textContent).not.toContain(copy.title.en);
  });

  it('never renders the retired "G Desktop" brand', () => {
    const { host } = render('g-music');

    expect(host.textContent).not.toContain('G Desktop');
  });
});
