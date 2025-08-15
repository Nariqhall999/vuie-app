import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Profile } from '../components/Profile';

describe('Profile Component', () => {
  const mockOnBack = vi.fn();
  const mockOnMessagesClick = vi.fn();

  beforeEach(() => {
    render(
      <Profile
        user={null}
        onBack={mockOnBack}
        onMessagesClick={mockOnMessagesClick}
      />
    );
  });

  it('renders profile tabs', () => {
    const tabs = screen.getAllByRole('button');
    expect(tabs.some(tab => tab.innerHTML.includes('Grid'))).toBeTruthy();
    expect(tabs.some(tab => tab.innerHTML.includes('Heart'))).toBeTruthy();
    expect(tabs.some(tab => tab.innerHTML.includes('Bookmark'))).toBeTruthy();
    expect(tabs.some(tab => tab.innerHTML.includes('Music'))).toBeTruthy();
  });

  it('shows inbox button', () => {
    const inboxButton = screen.getByRole('button', { name: /inbox/i });
    expect(inboxButton).toBeInTheDocument();
  });

  it('switches between tabs', () => {
    const tabs = screen.getAllByRole('button');
    const musicTab = tabs.find(tab => tab.innerHTML.includes('Music'));
    if (musicTab) {
      fireEvent.click(musicTab);
      expect(screen.getByText(/tracks/i)).toBeInTheDocument();
      expect(screen.getByText(/playlists/i)).toBeInTheDocument();
    }
  });
});