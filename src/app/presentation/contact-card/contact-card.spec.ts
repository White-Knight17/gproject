import { TestBed } from '@angular/core/testing';
import { LanguageService } from '../../application/language.service';
import { ContactCard } from './contact-card';

describe('ContactCard', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [ContactCard] });
  });

  afterEach(() => {
    localStorage.clear();
  });

  function channelsIn(host: HTMLElement): HTMLAnchorElement[] {
    return Array.from(host.querySelectorAll('a[href]')) as HTMLAnchorElement[];
  }

  it('renders three channels, each pointing back at this section', () => {
    const language = TestBed.inject(LanguageService);
    const fixture = TestBed.createComponent(ContactCard);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const channels = channelsIn(host);

    expect(channels.length).toBe(language.contactChannels().length);
    expect(channels.length).toBe(3);

    for (const channel of channels) {
      expect(channel.getAttribute('href')).toBe('#contact');
    }
  });

  it('states that the owner supplies the real addresses, in both languages', () => {
    const language = TestBed.inject(LanguageService);
    const englishNote = language.catalog.strings.commission.note.en;
    const spanishNote = language.catalog.strings.commission.note.es;
    const fixture = TestBed.createComponent(ContactCard);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.textContent).toContain(englishNote);

    language.setLanguage('es');
    fixture.detectChanges();

    expect(host.textContent).toContain(spanishNote);
    expect(host.textContent).not.toContain(englishNote);
  });

  it('never invents an address: no mailto, tel or external link is rendered', () => {
    const fixture = TestBed.createComponent(ContactCard);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelectorAll('a[href^="mailto:"], a[href^="tel:"], a[href^="http"]').length).toBe(0);
  });
});
