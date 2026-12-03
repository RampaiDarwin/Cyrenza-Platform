import { afterEach, expect, it, vi } from 'vitest';
import { setupInterceptors } from '@/lib/api/interceptors';
import axios, { AxiosError, CanceledError, type InternalAxiosRequestConfig } from 'axios';

afterEach(() => { window.dispatchEvent(new Event('pageshow')); });

it('does not start a new read from a discarded page, and reads again after restoration', async () => {
  const client = axios.create();
  setupInterceptors(client);
  const adapter = vi.fn(async (config) => ({ data: {}, status: 200, statusText: 'OK', headers: {}, config }));
  client.defaults.adapter = adapter;
  window.dispatchEvent(new Event('beforeunload'));
  await expect(client.get('/conversations/saved')).rejects.toBeInstanceOf(CanceledError);
  await expect(client.head('/conversations/saved')).rejects.toBeInstanceOf(CanceledError);
  expect(adapter).not.toHaveBeenCalled();
  window.dispatchEvent(new Event('pageshow'));
  await expect(client.get('/conversations/saved')).resolves.toMatchObject({ status: 200 });
  expect(adapter).toHaveBeenCalledTimes(1);
});

it('does not convert an in-flight denial into cancellation during departure', async () => {
  const client = axios.create();
  setupInterceptors(client);
  client.defaults.adapter = async (config) => {
    window.dispatchEvent(new Event('beforeunload'));
    throw new AxiosError('Forbidden', 'ERR_BAD_REQUEST', config, undefined, {
      data: { detail: 'Source access revoked' }, status: 403, statusText: 'Forbidden', headers: {}, config,
    });
  };
  await expect(client.get('/conversations/restricted')).rejects.toMatchObject({ status: 403 });
});

it('preserves a backend 403 so cached restricted content can be evicted', async () => {
  const client = axios.create();
  setupInterceptors(client);
  client.defaults.adapter = async (config) => {
    throw new AxiosError('Forbidden', 'ERR_BAD_REQUEST', config as InternalAxiosRequestConfig, undefined, {
      data: { detail: 'Tabular evidence is not available' }, status: 403, statusText: 'Forbidden', headers: {}, config: config as InternalAxiosRequestConfig,
    });
  };
  await expect(client.get('/tabular/restricted', { _skipAuth: true } as never)).rejects.toMatchObject({ status: 403 });
});

it('preserves cancelled reads rather than reporting a network failure', async () => {
  const client = axios.create();
  setupInterceptors(client);
  const cancellation = new CanceledError('View closed');
  client.defaults.adapter = async () => { throw cancellation; };
  await expect(client.get('/tabular/result/grid')).rejects.toBe(cancellation);
});
