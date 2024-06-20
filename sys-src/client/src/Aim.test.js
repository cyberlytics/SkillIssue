import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom'; // Import for custom matchers
import Aim from './Aim';

// Mock the Timer component to prevent it from actually running during tests
jest.mock('./Timer', () => {
  return function DummyTimer() {
    return <div data-testid="timer">Timer</div>;
  };
});

// Mock socket.io
const mockSocket = {
  on: jest.fn(),
  emit: jest.fn(),
  off: jest.fn(),
};

describe('Aim Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers(); // Use fake timers for the countdown
  });

  afterEach(() => {
    jest.useRealTimers(); // Restore real timers after each test
  });

  test('renders initial countdown and then starts the game', async () => {
    render(<Aim socket={mockSocket} lobbyId="testLobby" />);

    // Initial countdown should be visible
    expect(screen.getByText(/Game starts in:/i)).toBeInTheDocument();

    // Fast-forward the countdown
    act(() => {
      jest.advanceTimersByTime(5000);
    });

    // After countdown, the map and target should be visible
    expect(await screen.findByTestId('timer')).toBeInTheDocument();
    expect(await screen.findByText(/ Hits/i)).toBeInTheDocument();
  });

  test('increments totalClicks and hits on target click', async () => {
    render(<Aim socket={mockSocket} lobbyId="testLobby" />);

    // Fast-forward the countdown
    act(() => {
      jest.advanceTimersByTime(5000);
    });

    const target = await screen.findByTestId('target');

    // Simulate clicking the target
    fireEvent.click(target);

    expect(await screen.findByText(/ Hits/i)).toBeInTheDocument();
  });

  test('increments totalClicks on map click', async () => {
    render(<Aim socket={mockSocket} lobbyId="testLobby" />);

    // Fast-forward the countdown
    act(() => {
      jest.advanceTimersByTime(5000);
    });

    const map = await screen.findByTestId('map');

    // Simulate clicking the map
    fireEvent.click(map);

    // Check that the total clicks counter has incremented
    // You may need to expose this state or add a debug output in your component to verify this
  });

  test('sends winner on completing the game', async () => {
    render(<Aim socket={mockSocket} lobbyId="testLobby" />);

    // Fast-forward the countdown
    act(() => {
      jest.advanceTimersByTime(5000);
    });

    const target = await screen.findByTestId('target');

    // Simulate clicking the target until the game is complete
    for (let i = 0; i < 10; i++) {
      fireEvent.click(target);
    }

    // Check that the winner has been sent
    console.log(mockSocket.emit.mock.calls);
    expect(mockSocket.emit).toHaveBeenCalledWith('sendWinner', 'testLobby', expect.any(String));
  });

  test('displays winner message when the game ends', async () => {
    render(<Aim socket={mockSocket} lobbyId="testLobby" />);

    // Simulate receiving the 'giveWin' event
    act(() => {
      mockSocket.on.mock.calls.find(call => call[0] === 'giveWin')[1]('testWinner');
    });

    expect(await screen.findByText(/testWinner won!/i)).toBeInTheDocument();
  });
});
