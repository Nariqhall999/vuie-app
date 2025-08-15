import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AuthModal } from '../components/AuthModal';

describe('AuthModal Component', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    render(<AuthModal onClose={mockOnClose} />);
  });

  it('renders sign in form by default', () => {
    expect(screen.getByText(/sign in - veiwey/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter your email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter your password/i)).toBeInTheDocument();
  });

  it('toggles between sign in and sign up', () => {
    const signUpLink = screen.getByRole('button', { name: /sign up/i });
    fireEvent.click(signUpLink);
    expect(screen.getByText(/create account - veiwey/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/choose a username/i)).toBeInTheDocument();
  });

  it('closes modal when clicking close button', () => {
    const closeButton = screen.getByRole('button', { name: '' });
    fireEvent.click(closeButton);
    expect(mockOnClose).toHaveBeenCalled();
  });
});