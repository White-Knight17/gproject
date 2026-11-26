import { splitWordmark } from './wordmark';

describe('splitWordmark', () => {
  it('separates the suite wordmark at its middle dot', () => {
    expect(splitWordmark('G·Production')).toEqual({ lead: 'G', dot: '·', tail: 'Production' });
  });

  it('keeps a name without a separator whole', () => {
    expect(splitWordmark('Project')).toEqual({ lead: 'Project', dot: '', tail: '' });
  });
});
