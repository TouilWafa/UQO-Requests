import { describe, it, beforeEach, vi } from 'vitest';
import { apiFetch, apiGet, apiPost } from '../apiClient';

// Mock de handleApiResponse et isAuthError depuis errorHandler
vi.mock('../errorHandler.js');

describe('apiClient', () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn();
  });

  describe('apiFetch', () => {
    it('should make GET request with proper headers');
    it('should include Content-Type header');
    it('should handle network errors gracefully');
  });

  describe('apiGet', () => {
    it('should call apiFetch with GET method');
  });

  describe('apiPost', () => {
    it('should call apiFetch with POST method and body');
  });
});
