import { beforeEach, describe, expect, it } from 'vitest';
import {
  ACCESS_TOKEN_KEY,
  CURRENT_USER_KEY,
  REFRESH_TOKEN_KEY,
  getAccessToken,
  saveAuthSession,
  clearAuthSession,
  getCurrentUser,
  getRefreshToken,
  getStoredAuthSession,
  isAuthenticated,
} from '../auth';

describe('auth utilities', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('saveAuthSession', () => {
    it('should save user and tokens to localStorage', () => {
      const user = { id: 1, email: 'alice@example.com' };

      saveAuthSession({
        user,
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      });

      expect(localStorage.getItem(CURRENT_USER_KEY)).toBe(JSON.stringify(user));
      expect(localStorage.getItem(ACCESS_TOKEN_KEY)).toBe('access-token');
      expect(localStorage.getItem(REFRESH_TOKEN_KEY)).toBe('refresh-token');
    });

    it('should clear missing values gracefully', () => {
      localStorage.setItem(CURRENT_USER_KEY, '{"id":1}');
      localStorage.setItem(ACCESS_TOKEN_KEY, 'old-access');
      localStorage.setItem(REFRESH_TOKEN_KEY, 'old-refresh');

      saveAuthSession({ user: null, accessToken: null, refreshToken: null });

      expect(localStorage.getItem(CURRENT_USER_KEY)).toBeNull();
      expect(localStorage.getItem(ACCESS_TOKEN_KEY)).toBeNull();
      expect(localStorage.getItem(REFRESH_TOKEN_KEY)).toBeNull();
    });
  });

  describe('clearAuthSession', () => {
    it('should remove user data and tokens from localStorage', () => {
      localStorage.setItem(CURRENT_USER_KEY, '{"id":1}');
      localStorage.setItem(ACCESS_TOKEN_KEY, 'access');
      localStorage.setItem(REFRESH_TOKEN_KEY, 'refresh');

      clearAuthSession();

      expect(localStorage.getItem(CURRENT_USER_KEY)).toBeNull();
      expect(localStorage.getItem(ACCESS_TOKEN_KEY)).toBeNull();
      expect(localStorage.getItem(REFRESH_TOKEN_KEY)).toBeNull();
    });
  });

  describe('getCurrentUser', () => {
    it('should return null when no user is stored', () => {
      expect(getCurrentUser()).toBeNull();
    });

    it('should return stored user data', () => {
      const user = { id: 7, email: 'bob@example.com' };
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));

      expect(getCurrentUser()).toEqual(user);
    });

    it('should return null when localStorage contains invalid JSON', () => {
      localStorage.setItem(CURRENT_USER_KEY, '{invalid');

      expect(getCurrentUser()).toBeNull();
    });
  });

  describe('token getters', () => {
    it('should return stored access and refresh tokens', () => {
      localStorage.setItem(ACCESS_TOKEN_KEY, 'access-123');
      localStorage.setItem(REFRESH_TOKEN_KEY, 'refresh-123');

      expect(getAccessToken()).toBe('access-123');
      expect(getRefreshToken()).toBe('refresh-123');
    });
  });

  describe('getStoredAuthSession', () => {
    it('should return the complete stored session', () => {
      const user = { id: 2, email: 'carol@example.com' };
      saveAuthSession({
        user,
        accessToken: 'access-2',
        refreshToken: 'refresh-2',
      });

      expect(getStoredAuthSession()).toEqual({
        currentUser: user,
        accessToken: 'access-2',
        refreshToken: 'refresh-2',
      });
    });
  });

  describe('isAuthenticated', () => {
    it('should return false when user is not authenticated', () => {
      expect(isAuthenticated()).toBe(false);
    });

    it('should return false when token is missing', () => {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ id: 1 }));

      expect(isAuthenticated()).toBe(false);
    });

    it('should return true when user and token are present', () => {
      saveAuthSession({
        user: { id: 3, email: 'dave@example.com' },
        accessToken: 'access-3',
        refreshToken: 'refresh-3',
      });

      expect(isAuthenticated()).toBe(true);
    });
  });
});
