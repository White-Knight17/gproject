import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LanguageService } from '../../application/language.service';
import { PortfolioHome } from './portfolio-home';

describe('PortfolioHome', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({
      imports: [PortfolioHome],
      providers: [provideRouter([])],
    });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.lang = 'en';
  });

  function render(): { fixture: ReturnType<typeof TestBed.createComponent<PortfolioHome>>; host: HTMLElement } {
    const fixture = TestBed.createComponent(PortfolioHome);
    fixture.detectChanges();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  it('signs the home screen with the owner display name through the signature slot', () => {
    const language = TestBed.inject(LanguageService);
    const ownerName = language.catalog.portfolio.ownerDisplayName;
    const { host } = render();
    const signature = host.querySelector('app-hero-signature');

    expect(signature).not.toBeNull();
    expect(signature?.querySelectorAll('.sig-letter').length).toBe(Array.from(ownerName).length);
    expect(signature?.textContent).toContain(ownerName);
    expect(host.querySelector('h1')?.contains(signature)).toBe(true);
  });

  it('shows the owner portrait with its alt text instead of a pending frame', () => {
    const language = TestBed.inject(LanguageService);
    const copy = language.catalog.strings.portfolio;
    const { host } = render();
    const frame = host.querySelector('.portrait');

    expect(frame).not.toBeNull();

    const image = frame?.querySelector('img.portrait-img') as HTMLImageElement | null;
    expect(image).not.toBeNull();
    expect(image?.getAttribute('alt')).toBe(copy.photoAlt.en);
    expect(image?.getAttribute('src')).toContain('portrait.webp');
    expect(frame?.querySelector('.portrait-pending')).toBeNull();
    expect(frame?.textContent).not.toContain(copy.photoPending.en);
  });

  it('falls back to a labelled pending frame when the portrait cannot load', () => {
    const language = TestBed.inject(LanguageService);
    const copy = language.catalog.strings.portfolio;
    const { fixture, host } = render();

    host.querySelector('img.portrait-img')?.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    const pending = host.querySelector('.portrait-pending');
    expect(pending).not.toBeNull();
    expect(pending?.getAttribute('role')).toBe('img');
    expect(pending?.getAttribute('aria-label')).toBe(copy.photoAlt.en);
    expect(pending?.textContent).toContain(copy.photoPending.en);
    expect(host.querySelector('img.portrait-img')).toBeNull();
  });

  it('renders one card per catalog application with a working see-more link', () => {
    const language = TestBed.inject(LanguageService);
    const apps = language.portfolioApps();
    const { host } = render();
    const cards = Array.from(host.querySelectorAll('li.app-card'));

    expect(cards.length).toBe(apps.length);

    const link = host.querySelector('a.see-more');
    expect(link?.getAttribute('href')).toBe('/apps/g-music');
    expect(link?.textContent).toContain(language.t(language.catalog.strings.portfolio.seeMore));

    for (const app of apps) {
      const card = cards.find((entry) => entry.textContent?.includes(app.name));
      expect(card, `no card renders ${app.name}`).toBeDefined();
      expect(card?.querySelector('.chip')?.textContent).toBe(app.statusLabel);
    }
  });

  it('keeps the unannounced program a reserved seat, without a dead link', () => {
    const language = TestBed.inject(LanguageService);
    const copy = language.catalog.strings.portfolio;
    const { host } = render();
    const planned = host.querySelectorAll('li.app-card[data-status="planned"]');

    expect(planned.length).toBe(1);

    for (const card of Array.from(planned)) {
      expect(card.querySelector('a')).toBeNull();
      expect(card.textContent).toContain(copy.notAnnounced.en);
      expect(card.textContent).toContain(copy.imagePending.en);
    }
  });

  it('states the role, the intro and the suite status in the hero', () => {
    const language = TestBed.inject(LanguageService);
    const copy = language.catalog.strings.portfolio;
    const { fixture, host } = render();

    expect(host.textContent).toContain(copy.role.en);
    expect(host.textContent).toContain(copy.intro.en);
    expect(host.textContent).toContain(copy.suiteStatus.en);

    language.setLanguage('es');
    fixture.detectChanges();

    expect(host.textContent).toContain(copy.suiteStatus.es);
    expect(host.textContent).not.toContain(copy.suiteStatus.en);
  });

  it('positions the hero as a full-stack developer and DevOps engineer', () => {
    const language = TestBed.inject(LanguageService);
    const copy = language.catalog.strings.portfolio;
    const { fixture, host } = render();
    const role = host.querySelector('.role');

    expect(copy.role.en).toBe('Full-Stack Developer & DevOps');
    expect(role?.textContent?.trim()).toBe(copy.role.en);

    language.setLanguage('es');
    fixture.detectChanges();

    expect(copy.role.es).toBe('Desarrollador Full-Stack & DevOps');
    expect(role?.textContent?.trim()).toBe(copy.role.es);
  });

  it('adds the capability families and the other work between the index and contact', () => {
    const { host } = render();
    const capabilities = host.querySelector('app-capabilities-overview');
    const otherWork = host.querySelector('app-other-work');
    const index = host.querySelector('app-applications-index');
    const contact = host.querySelector('#contact');

    expect(index).not.toBeNull();
    expect(capabilities).not.toBeNull();
    expect(otherWork).not.toBeNull();
    expect(contact).not.toBeNull();

    const position = (node: Element | null): number =>
      node === null ? -1 : Array.from(host.querySelectorAll('*')).indexOf(node);

    expect(position(index)).toBeLessThan(position(capabilities));
    expect(position(capabilities)).toBeLessThan(position(otherWork));
    expect(position(otherWork)).toBeLessThan(position(contact));
  });

  it('places the ecosystem map after the other work and before the progress block', () => {
    const { host } = render();
    const ecosystem = host.querySelector('app-ecosystem-map');
    const otherWork = host.querySelector('app-other-work');
    const progress = host.querySelector('#progress');

    expect(ecosystem).not.toBeNull();
    expect(ecosystem?.querySelector('section#ecosystem')).not.toBeNull();

    const position = (node: Element | null): number =>
      node === null ? -1 : Array.from(host.querySelectorAll('*')).indexOf(node);

    expect(position(otherWork)).toBeLessThan(position(ecosystem));
    expect(position(ecosystem)).toBeLessThan(position(progress));
  });

  it('links the full profile page from the progress block', () => {
    const language = TestBed.inject(LanguageService);
    const copy = language.catalog.strings.portfolio;
    const { host } = render();
    const link = host.querySelector('a.profile-link');

    expect(link?.getAttribute('href')).toBe('/about');
    expect(link?.textContent).toContain(copy.aboutLink.en);
  });

  it('exposes the owner-supplies note on the contributions and cafecito sections, in both languages', () => {
    const language = TestBed.inject(LanguageService);
    const copy = language.catalog.strings.portfolio;
    const { fixture, host } = render();

    expect(host.querySelector('#contributions')?.textContent).toContain(copy.ownerSupplies.en);
    expect(host.querySelector('#cafecito')?.textContent).toContain(copy.ownerSupplies.en);

    language.setLanguage('es');
    fixture.detectChanges();

    expect(host.querySelector('#contributions')?.textContent).toContain(copy.ownerSupplies.es);
    expect(host.querySelector('#cafecito')?.textContent).toContain(copy.ownerSupplies.es);
    expect(host.querySelector('#contributions')?.textContent).not.toContain(copy.ownerSupplies.en);
  });

  it('publishes only the owner email: every other link stays on the page or routes in-app', () => {
    const { host } = render();
    const links = Array.from(host.querySelectorAll('a[href]')) as HTMLAnchorElement[];

    expect(links.length).toBeGreaterThan(0);

    for (const link of links) {
      const href = link.getAttribute('href') ?? '';

      expect(
        href.startsWith('#') ||
          href.startsWith('/') ||
          href === 'mailto:germangiorgio1998@gmail.com',
      ).toBe(true);
      expect(href).not.toContain('http');
      expect(href).not.toContain('github');
    }
  });

  it('carries one h1, the landmarks and the contact section on the same screen', () => {
    const { host } = render();

    expect(host.querySelectorAll('h1').length).toBe(1);
    expect(host.querySelector('main#main')).not.toBeNull();
    expect(host.querySelector('#apps')).not.toBeNull();
    expect(host.querySelector('#progress')).not.toBeNull();
    expect(host.querySelector('#contact')).not.toBeNull();
  });

  it('never renders the retired "G Desktop" brand or a location', () => {
    const { host } = render();
    const text = host.textContent ?? '';

    expect(text).not.toContain('G Desktop');
    expect(text).not.toContain('github.com');
    expect(text).not.toMatch(/\b(located in|based in|ubicad[oa] en)\b/i);
  });
});
