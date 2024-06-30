import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import Aim from './Aim';

// Mock the Timer component to prevent it from actually running during tests
jest.mock('./Timer', () => {
    return function DummyTimer() {
        return <div data-testid="timer">Timer</div>;
    };
});

const mockSocket = {
    on: jest.fn(),
    emit: jest.fn(),
    off: jest.fn(),
};

const mockLobbyId = 'testLobby';

describe('Aim Component', () => {
    beforeEach(() => {
        mockSocket.on.mockClear();
        mockSocket.emit.mockClear();
        mockSocket.off.mockClear();
    });

    test('renders initial countdown and then starts the game', async () => {
        render(<Aim socket={mockSocket} lobbyId={mockLobbyId} />);

        // Initial countdown should be visible
        expect(await screen.findByText(/Game starts in:/i)).toBeInTheDocument();

        // Fast-forward the countdown
        act(() => {
            jest.advanceTimersByTime(5000);
        });

        // After countdown, the map and target should be visible
        expect(await screen.findByTestId('timer')).toBeInTheDocument();
        expect(await screen.findByText((content, element) => content.trim() === '0 Hits')).toBeInTheDocument();
    });

    test('increments totalClicks and hits on target click', async () => {
        render(<Aim socket={mockSocket} lobbyId={mockLobbyId} />);

        // Fast-forward the countdown
        act(() => {
            jest.advanceTimersByTime(5000);
        });

        const target = await screen.findByTestId('target');

        // Simulate clicking the target
        fireEvent.click(target);

        expect(await screen.findByText((content, element) => content.trim() === '1 Hits')).toBeInTheDocument();
    });

    test('increments totalClicks on map click', async () => {
        render(<Aim socket={mockSocket} lobbyId={mockLobbyId} />);

        // Fast-forward the countdown
        act(() => {
            jest.advanceTimersByTime(5000);
        });

        const map = await screen.findByTestId('map');

        // Simulate clicking the map
        fireEvent.click(map);

        // Check the accuracy calculation
        expect(await screen.findByText((content, element) => content.includes('Accuracy:'))).toBeInTheDocument();
    });

    test('sends winner on completing the game', async () => {
        render(<Aim socket={mockSocket} lobbyId={mockLobbyId} />);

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
        expect(mockSocket.emit).toHaveBeenCalledWith('sendWinner', 'testLobby', expect.any(String));
    });

    test('displays winner message when the game ends', async () => {
        render(<Aim socket={mockSocket} lobbyId={mockLobbyId} />);

        // Simulate receiving a winner
        act(() => {
            mockSocket.on.mock.calls.forEach(([event, handler]) => {
                if (event === 'giveWin') {
                    handler('testWinner');
                }
            });
        });

        expect(await screen.findByText(/testWinner won!/i)).toBeInTheDocument();
    });
});
