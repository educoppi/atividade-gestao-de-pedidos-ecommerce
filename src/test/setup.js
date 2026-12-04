import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { reiniciarBanco } from '../services/mockApi.js';

// O jsdom não implementa estes métodos do navegador
HTMLDialogElement.prototype.showModal = function showModal() {
  this.setAttribute('open', '');
};
HTMLDialogElement.prototype.close = function close() {
  this.removeAttribute('open');
};
window.scrollTo = () => {};

beforeEach(() => {
  localStorage.clear();
  reiniciarBanco();
});

afterEach(() => cleanup());
