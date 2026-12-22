import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import axios, { AxiosError } from 'axios';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it } from 'vitest';
import App from './App';
import store from './redux/store';

const RECLAIM = { id: 7, name: 'Denim', composition: 'cotton', quantity_num: 2, quantity_label: 'lbs', body: 'blue', photo_url: [''] };

// stands in for the server: reads succeed, and the session has expired for deletes
const fakeServer = async (config) => {
  const response = { status: 200, headers: {}, config, data: { status: 'success', payload: [] } };
  if (config.method === 'delete') {
    throw new AxiosError('unauthorized', 'ERR_BAD_REQUEST', config, null, { ...response, status: 401 });
  }
  if (config.url.startsWith('/reclaims/sellReclaimed')) response.data.payload = [RECLAIM];
  if (config.url === '/creators/1') response.data.payload = { username: 'EmilyS' };
  return response;
};

const renderAt = (path) => render(
  <Provider store={store}>
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  </Provider>
);

beforeEach(() => {
  axios.defaults.adapter = fakeServer;
  localStorage.clear();
});
afterEach(cleanup);

it('shows the login form to a signed out visitor', () => {
  renderAt('/');
  expect(screen.getByRole('button', { name: 'Log In' })).toBeDefined();
});

it('logs out when the server no longer accepts the session', async () => {
  localStorage.setItem('cId', '1');
  renderAt('/creator/1');

  fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));

  expect(await screen.findByRole('button', { name: 'Log In' })).toBeDefined();
  expect(localStorage.getItem('cId')).toBeNull();
});
