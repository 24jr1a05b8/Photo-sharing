import { describe, expect, it } from 'vitest';
import { parseFolderId } from './parseLink';

const ID = '1AbCdEfGhIjKlMnOpQrStUvWxYz012345';

describe('parseFolderId', () => {
  it('reads /folders/ links', () => {
    expect(parseFolderId(`https://drive.google.com/drive/folders/${ID}?usp=sharing`)).toBe(ID);
    expect(parseFolderId(`https://drive.google.com/drive/u/0/folders/${ID}`)).toBe(ID);
  });
  it('reads open?id= links', () => {
    expect(parseFolderId(`https://drive.google.com/open?id=${ID}`)).toBe(ID);
  });
  it('accepts a bare id', () => {
    expect(parseFolderId(ID)).toBe(ID);
  });
  it('rejects junk and empty input', () => {
    expect(parseFolderId('')).toBeNull();
    expect(parseFolderId('hello world')).toBeNull();
    expect(parseFolderId('https://example.com/page')).toBeNull();
  });
});
