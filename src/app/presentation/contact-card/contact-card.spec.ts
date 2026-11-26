import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LanguageService } from '../../application/language.service';
import { ContactCard } from './contact-card';

describe('ContactCard', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [ContactCard], providers: [provideRouter([])] });
  });

  afterEach(() => {
    localStorage.clear();
  });

  function render(): {
    fixture: ReturnType<typeof TestBed.createComponent<ContactCard>>;
    host: HTMLElement;
  } {
    const fixture = TestBed.createComponent(ContactCard);
    fixture.detectChanges();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  function channelsIn(host: HTMLElement): HTMLAnchorElement[] {
    return Array.from(host.querySelectorAll('a[href]')) as HTMLAnchorElement[];
  }

  it('publishes the owner email as the single live channel', () => {
    const { host } = render();
    const email = host.querySelector('a[href^="mailto:"]');

    expect(email?.getAttribute('href')).toBe('mailto:germangiorgio1998@gmail.com');
  });

  it('keeps the two channels the owner has not supplied pointing back at this section', () => {
    const language = TestBed.inject(LanguageService);
    const { host } = render();
    const channels = channelsIn(host);
    const placeholder = channels.filter((channel) => channel.getAttribute('href') === '#contact');

    expect(channels.length).toBe(language.contactChannels().length);
    expect(channels.length).toBe(3);
    expect(placeholder.length).toBe(2);
  });

  it('invents no other address: no tel, http or second mailto link', () => {
    const { host } = render();
    const anchors = channelsIn(host);
    const mailtos = anchors.filter((anchor) => (anchor.getAttribute('href') ?? '').startsWith('mailto:'));

    expect(mailtos.length).toBe(1);
    expect(host.querySelectorAll('a[href^="tel:"], a[href^="http"]').length).toBe(0);
  });

  it('keeps the owner-supplies note visible beside the live email, in both languages', () => {
    const language = TestBed.inject(LanguageService);
    const englishNote = language.catalog.strings.commission.note.en;
    const spanishNote = language.catalog.strings.commission.note.es;
    const { fixture, host } = render();

    expect(host.textContent).toContain(englishNote);

    language.setLanguage('es');
    fixture.detectChanges();

    expect(host.textContent).toContain(spanishNote);
    expect(host.textContent).not.toContain(englishNote);
  });
});

describe('ContactCard page copy', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({ imports: [ContactCard], providers: [provideRouter([])] });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
  });

  it('keeps the shared commission letter when no page supplies its own', () => {
    const fixture = TestBed.createComponent(ContactCard);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const commission = TestBed.inject(LanguageService).catalog.strings.commission;

    expect(host.textContent).toContain(commission.title.en);
    expect(host.textContent).toContain(commission.intro.en);
  });

  it('renders the letter a page supplies, keeping the same three channels', () => {
    const fixture = TestBed.createComponent(ContactCard);
    const pageCopy = TestBed.inject(LanguageService).catalog.strings.portfolio.contact;

    fixture.componentRef.setInput('copy', pageCopy);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;

    expect(host.textContent).toContain(pageCopy.title.en);
    expect(host.textContent).toContain(pageCopy.note.en);
    expect(host.textContent).not.toContain(
      TestBed.inject(LanguageService).catalog.strings.commission.title.en,
    );
    expect(host.querySelectorAll('a[href="#contact"]').length).toBe(2);
    expect(host.querySelectorAll('a[href^="mailto:"]').length).toBe(1);
  });
});
