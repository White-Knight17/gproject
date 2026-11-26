import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LanguageService } from '../../application/language.service';
import { AboutPage } from './about-page';

describe('AboutPage', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({
      imports: [AboutPage],
      providers: [provideRouter([])],
    });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
  });

  function render(): {
    fixture: ReturnType<typeof TestBed.createComponent<AboutPage>>;
    host: HTMLElement;
  } {
    const fixture = TestBed.createComponent(AboutPage);
    fixture.detectChanges();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  it('carries exactly one h1 and a real heading order', () => {
    const { host } = render();
    const headings = Array.from(host.querySelectorAll('h1, h2, h3, h4, h5, h6'));

    expect(host.querySelectorAll('h1').length).toBe(1);
    expect(headings[0]?.tagName).toBe('H1');
    expect(host.querySelectorAll('h2').length).toBeGreaterThan(2);
    expect(host.querySelectorAll('h3').length).toBeGreaterThan(0);
  });

  it('opens with the profile paragraph of the catalog', () => {
    const language = TestBed.inject(LanguageService);
    const about = language.about();
    const { host } = render();
    const profile = host.querySelector('.about-profile');

    expect(about.profile.trim().length).toBeGreaterThan(0);
    expect(profile?.textContent?.trim()).toBe(about.profile);
  });

  it('renders every experience entry with its period, role and bullets', () => {
    const language = TestBed.inject(LanguageService);
    const experience = language.about().experience;
    const { host } = render();
    const jobs = Array.from(host.querySelectorAll('li.job')) as HTMLElement[];

    expect(experience.length).toBe(2);
    expect(jobs.length).toBe(experience.length);

    experience.forEach((entry, index) => {
      const job = jobs[index];

      expect(job?.querySelector('.period')?.textContent?.trim()).toBe(entry.period);
      expect(job?.querySelector('h3')?.textContent?.trim()).toBe(entry.role);

      const bullets = Array.from(job?.querySelectorAll('.bullets li') ?? []).map((item) =>
        item.textContent?.trim(),
      );

      expect(entry.bullets.length).toBeGreaterThan(0);
      expect(bullets).toEqual([...entry.bullets]);
    });
  });

  it('states the two periods the profile is built on', () => {
    const { host } = render();

    expect(host.textContent).toContain('October 2023 – present');
    expect(host.textContent).toContain('Before October 2023');
  });

  it('renders education with the degree and its year, and the languages with their level', () => {
    const language = TestBed.inject(LanguageService);
    const about = language.about();
    const { host } = render();
    const education = Array.from(host.querySelectorAll('li.school')) as HTMLElement[];
    const languages = Array.from(host.querySelectorAll('li.language')) as HTMLElement[];

    expect(education.length).toBe(about.education.length);
    expect(education.length).toBe(3);
    expect(languages.length).toBe(about.languages.length);
    expect(languages.length).toBe(2);

    expect(host.textContent).toContain('Analista en Sistemas');
    expect(host.textContent).toContain('2020');
    expect(host.textContent).toContain('Testing and AI-assisted development course');
    expect(host.textContent).toContain('Spanish');
    expect(host.textContent).toContain('English');
    expect(host.textContent).toContain('Technical reading and translation');

    about.education.forEach((entry, index) => {
      expect(education[index]?.querySelector('h3')?.textContent?.trim()).toBe(entry.title);

      if (entry.period !== undefined) {
        expect(education[index]?.querySelector('.school-period')?.textContent?.trim()).toBe(
          entry.period,
        );
      }
    });
  });

  it('groups the complete stack: four technology families plus the method group', () => {
    const language = TestBed.inject(LanguageService);
    const about = language.about();
    const families = language.capabilityFamilies();
    const { host } = render();
    const groups = Array.from(host.querySelectorAll('.stack-group')) as HTMLElement[];

    expect(about.stack.length).toBe(7);
    expect(groups.length).toBe(about.stack.length);
    expect(about.stack.slice(0, 4).map((group) => group.label)).toEqual(
      families.map((family) => family.title),
    );

    about.stack.forEach((group, index) => {
      const items = Array.from(groups[index]?.querySelectorAll('li') ?? []).map((item) =>
        item.textContent?.trim(),
      );

      expect(groups[index]?.querySelector('h3')?.textContent?.trim()).toBe(group.label);
      expect(items).toEqual([...group.items]);
      expect(group.items.length).toBeGreaterThan(0);
    });
  });

  it('links back to the portfolio home', () => {
    const language = TestBed.inject(LanguageService);
    const copy = language.catalog.strings.aboutPage;
    const { host } = render();
    const back = host.querySelector('a.back');

    expect(back?.getAttribute('href')).toBe('/');
    expect(back?.textContent).toContain(copy.backHome.en);
  });

  it('renders the whole profile in Spanish when the language flips', () => {
    const language = TestBed.inject(LanguageService);
    const english = language.catalog.strings.aboutPage;
    const { fixture, host } = render();

    language.setLanguage('es');
    fixture.detectChanges();

    const spanish = language.about();

    expect(host.textContent).toContain('Analista en Sistemas');
    expect(host.textContent).toContain('Octubre 2023 – presente');
    expect(host.textContent).toContain('Antes de octubre de 2023');
    expect(host.textContent).toContain('Español');
    expect(host.textContent).toContain('Nativo');
    expect(host.textContent).toContain(spanish.profile);
    expect(host.textContent).not.toContain(english.intro.en);
    expect(host.textContent).not.toContain('October 2023 – present');
  });

  it('never renders the retired brand or a GitHub address', () => {
    const { host } = render();
    const text = host.textContent ?? '';

    expect(text).not.toContain('G Desktop');
    expect(text).not.toContain('github.com');
  });
});
