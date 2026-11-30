import {
  SHARED_ELEMENT_PREFIX,
  sharedElementAllowed,
  sharedElementName,
} from './shared-element.directive';

describe('shared element names', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.removeAttribute('data-motion');
  });

  it('derives the name from the slug, prefixed so it can never collide with a surface', () => {
    expect(SHARED_ELEMENT_PREFIX).toBe('app-');
    expect(sharedElementName('g-music')).toBe('app-g-music');
  });

  it('allows a name when motion is welcome and the document is not still', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, media: '' }));

    expect(sharedElementAllowed()).toBe(true);
  });

  it('refuses to name anything under reduced motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, media: '' }));

    expect(sharedElementAllowed()).toBe(false);
  });

  it('refuses to name anything in the explicit still state', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, media: '' }));
    document.documentElement.setAttribute('data-motion', 'still');

    expect(sharedElementAllowed()).toBe(false);
  });

  it('treats a platform that cannot report a preference as reduced motion', () => {
    vi.stubGlobal('matchMedia', undefined);

    expect(sharedElementAllowed()).toBe(false);
  });
});
