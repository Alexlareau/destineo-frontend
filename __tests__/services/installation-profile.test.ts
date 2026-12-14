import * as SecureStore from 'expo-secure-store';

import { getOrCreateInstallationToken } from '@/services/installation-profile';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
}));

describe('getOrCreateInstallationToken', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('reuses the saved token without calling the API', async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue('saved-install-token');
    const fetchMock = jest.spyOn(globalThis, 'fetch');

    await expect(getOrCreateInstallationToken()).resolves.toBe('saved-install-token');

    expect(SecureStore.getItemAsync).toHaveBeenCalledWith('destineo.installation-token');
    expect(fetchMock).not.toHaveBeenCalled();
    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();

  });

  it('create and save a new token if no saved token', async () => {
    const token = 'new-install-token';

    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(null);

    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ installation_token: token }),
    } as unknown as Response);

    await expect(getOrCreateInstallationToken()).resolves.toBe(token);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/profiles\/anonymous$/),
      expect.objectContaining({ method: 'POST' }),
    );
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      'destineo.installation-token',
      token
    );
  });

  it('reuse created token for next call', async () => {
    const token = 'new-install-token';

    jest.mocked(SecureStore.getItemAsync)
    .mockResolvedValue(null)
    .mockResolvedValueOnce(token);

    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ installation_token: token }),
    } as unknown as Response);

    await getOrCreateInstallationToken();
    await expect(getOrCreateInstallationToken()).resolves.toBe(token);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('fail if API return a HTTP error', async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(null);
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 500,
    } as unknown as Response);

    await expect(getOrCreateInstallationToken()).rejects.toThrow(
      'Failed to create anonymous profile (500)',
    );
    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
  });

  it('fail if answer does not contain a token', async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(null);
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({}),
    } as unknown as Response);

    await expect(getOrCreateInstallationToken()).rejects.toThrow(
      'installation_token manquant',
    );
    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
  });

  it('share error if network request fails', async () => {
    const networkError = new Error('Network error');

    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(null);
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(networkError);

    await expect(getOrCreateInstallationToken()).rejects.toBe(networkError);
    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
  });
});
