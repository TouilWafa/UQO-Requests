import { describe, it, beforeEach } from 'vitest';
import {
  saveAuthSession,
  clearAuthSession,
  getCurrentUser,
  isAuthenticated,
} from '../auth';

describe('auth utilities', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('saveAuthSession', () => {
    it('should save user data to localStorage');
    it('should handle null user gracefully');
  });

  describe('clearAuthSession', () => {
    it('should remove user data from localStorage');
  });

  describe('getCurrentUser', () => {
    it('should return null when no user is stored');
    it('should return stored user data');
    it('should return null when localStorage contains invalid JSON');
  });

  describe('isAuthenticated', () => {
    it('should return false when user is not authenticated');
    it('should return true when user is authenticated');
  });
});
