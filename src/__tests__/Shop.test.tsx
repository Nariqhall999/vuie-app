import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Shop } from '../components/Shop';

describe('Shop Component', () => {
  beforeEach(() => {
    render(<Shop />);
  });

  it('renders search bar', () => {
    expect(screen.getByPlaceholderText(/search products/i)).toBeInTheDocument();
  });

  it('shows category menu when clicking categories button', () => {
    const categoriesButton = screen.getByRole('button', { name: /categories/i });
    fireEvent.click(categoriesButton);
    expect(screen.getByText(/all categories/i)).toBeInTheDocument();
  });

  it('filters products by category', () => {
    const categoriesButton = screen.getByRole('button', { name: /categories/i });
    fireEvent.click(categoriesButton);
    const fashionCategory = screen.getByText(/fashion & apparel/i);
    fireEvent.click(fashionCategory);
    expect(screen.getByText(/fitness smart watch/i)).toBeInTheDocument();
  });

  it('shows correct filter buttons', () => {
    expect(screen.getByRole('button', { name: /most popular/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /creators/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /deals/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /favorites/i })).toBeInTheDocument();
  });
});