import { describe, it, beforeEach, vi } from 'vitest';
import { render } from '@testing-library/react';
import CreateRequest from '../CreateRequest';

// Mock de l'API
vi.mock('../../api/requests.js');

describe('CreateRequest Component', () => {
  const mockOnCreated = vi.fn();

  beforeEach(() => {
    mockOnCreated.mockClear();
    vi.clearAllMocks();
  });

  it('should render the form with all fields');
  it('should display form labels');
  it('should validate required fields');
  it('should validate minimum length of titre');
  it('should validate minimum length of description');
  it('should have correct default type value');
  it('should allow changing the type');
});
