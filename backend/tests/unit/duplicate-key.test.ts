import { onDuplicateKey } from '../../src/repositories/duplicate-key';

const taken = () => new Error('taken');

describe('onDuplicateKey', () => {
  it('replaces a unique index violation with the given error', async () => {
    const insert = () => Promise.reject(Object.assign(new Error('E11000'), { code: 11000 }));

    await expect(onDuplicateKey(insert, taken)).rejects.toThrow('taken');
  });

  it('passes any other failure through, so an outage is not reported as a duplicate', async () => {
    const failure = new Error('connection lost');

    await expect(onDuplicateKey(() => Promise.reject(failure), taken)).rejects.toBe(failure);
  });
});
