import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { createUser } from '../axios_api/api';
import Home from './Home';
import { BrowserRouter as Router } from 'react-router-dom';

// Mock createUser API function
jest.mock('../axios_api/api', () => ({
  createUser: jest.fn(),
}));

// Mock useNavigate from react-router-dom
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('Home Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders initial home view', () => {
    render(
      <Router>
        <Home />
      </Router>
    );
    expect(screen.getByText(/Welcome to the Game/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Name:/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Favorite Color:/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Submit/i })).toBeInTheDocument();
  });

  test('inputs text in the alias field', () => {
    render(
      <Router>
        <Home />
      </Router>
    );
    const aliasInput = screen.getByLabelText(/Name:/i);
    fireEvent.change(aliasInput, { target: { value: 'TestUser' } });
    expect(aliasInput.value).toBe('TestUser');
  });

  test('changes the color input', () => {
    render(
      <Router>
        <Home />
      </Router>
    );
    const colorInput = screen.getByLabelText(/Favorite Color:/i);
    fireEvent.change(colorInput, { target: { value: '#ff0000' } });
    expect(colorInput.value).toBe('#ff0000');
  });

  test('submits the form and navigates to /lobbies', async () => {
    createUser.mockResolvedValue({ id: '123', alias: 'TestUser' });

    render(
      <Router>
        <Home />
      </Router>
    );

    const aliasInput = screen.getByLabelText(/Name:/i);
    const colorInput = screen.getByLabelText(/Favorite Color:/i);
    const submitButton = screen.getByRole('button', { name: /Submit/i });

    fireEvent.change(aliasInput, { target: { value: 'TestUser' } });
    fireEvent.change(colorInput, { target: { value: '#ff0000' } });

    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(createUser).toHaveBeenCalledWith({
        alias: 'TestUser',
        region: 'Europe',
        ip: '127.0.0.1',
        color: '#ff0000',
      });
      expect(mockNavigate).toHaveBeenCalledWith('/lobbies');
    });
  });

  test('handles error on form submission', async () => {
    createUser.mockRejectedValue(new Error('Error creating user'));

    render(
      <Router>
        <Home />
      </Router>
    );

    const aliasInput = screen.getByLabelText(/Name:/i);
    const colorInput = screen.getByLabelText(/Favorite Color:/i);
    const submitButton = screen.getByRole('button', { name: /Submit/i });

    fireEvent.change(aliasInput, { target: { value: 'TestUser' } });
    fireEvent.change(colorInput, { target: { value: '#ff0000' } });

    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(createUser).toHaveBeenCalledWith({
        alias: 'TestUser',
        region: 'Europe',
        ip: '127.0.0.1',
        color: '#ff0000',
      });
      expect(mockNavigate).not.toHaveBeenCalled();
    });

    expect(screen.getByText(/Error creating user/i)).toBeInTheDocument();
  });
});
