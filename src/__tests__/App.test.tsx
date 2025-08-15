import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuthProvider } from '../components/AuthProvider';
import App from '../App';

describe('App Component', () => {
  beforeEach(() => {
    render(
      <AuthProvider>
        <App />
      </AuthProvider>
    );
  });

  it('renders the main navigation', () => {
    expect(screen.getByText(/home/i)).toBeInTheDocument();
    expect(screen.getByText(/discover/i)).toBeInTheDocument();
    expect(screen.getByText(/profile/i)).toBeInTheDocument();
  });

  it('shows sign in button when not authenticated', async () => {
    const signInButton = await screen.findByRole('button', { name: /sign in/i });
    expect(signInButton).toBeInTheDocument();
  });

  it('shows correct feed tabs', async () => {
    expect(screen.getByRole('button', { name: /groups/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /shop/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /following/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /for you/i })).toBeInTheDocument();
  });
});