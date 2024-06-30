import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import Lobbies from './Lobbies';

// Mock the Room and Game components to prevent rendering their actual content
jest.mock('./Room', () => {
    return function DummyRoom() {
        return <div data-testid="room">Room Component</div>;
    };
});

jest.mock('./Game', () => {
    return function DummyGame() {
        return <div data-testid="game">Game Component</div>;
    };
});

// Mock the socket.io-client module
jest.mock('socket.io-client', () => {
    const mSocket = {
        on: jest.fn(),
        emit: jest.fn(),
        off: jest.fn(),
    };
    return { io: () => mSocket };
});

describe('Lobbies Component', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('renders initial lobby view', () => {
        render(<Lobbies />);
        expect(screen.getByText(/Create Room/i)).toBeInTheDocument();
        expect(screen.getByText(/Join Room/i)).toBeInTheDocument();
    });

    test('creates a lobby and transitions to room view', async () => {
        render(<Lobbies />);
        
        const input = screen.getByPlaceholderText(/Enter Lobby ID to create/i);
        const button = screen.getByText(/Create Lobby/i);
        
        fireEvent.change(input, { target: { value: 'testLobby' } });
        fireEvent.click(button);
        
        await waitFor(() => {
            expect(screen.getByTestId('room')).toBeInTheDocument();
        });
    });

    test('joins a lobby and transitions to room view', async () => {
        render(<Lobbies />);
        
        const input = screen.getByPlaceholderText(/Enter Lobby ID to join/i);
        const button = screen.getByText(/Join Lobby/i);
        
        fireEvent.change(input, { target: { value: 'testLobby' } });
        fireEvent.click(button);
        
        await waitFor(() => {
            expect(screen.getByTestId('room')).toBeInTheDocument();
        });
    });

    test('transitions to game view when game starts', async () => {
        const { container } = render(<Lobbies />);
        const socket = require('socket.io-client').io();
        
        act(() => {
            socket.on.mock.calls.forEach(([event, handler]) => {
                if (event === 'gameState') {
                    handler({ status: 'started' });
                }
            });
        });

        await waitFor(() => {
            expect(screen.getByTestId('game')).toBeInTheDocument();
        });
    });

    test('fetches and displays rankings', async () => {
        // Mock the API responses
        jest.mock('../axios_api/api', () => ({
            getAllRanks: jest.fn().mockResolvedValue([{ _id: '1', place: 1, users_region: 'EU', games: 10, winrate: 80, users_id: '123' }]),
            getAllUsers: jest.fn().mockResolvedValue([{ _id: '123', alias: 'User1' }])
        }));

        render(<Lobbies />);

        const rankingButton = screen.getByText(/Ranking/i);
        fireEvent.click(rankingButton);

        await waitFor(() => {
            expect(screen.getByText(/User1/i)).toBeInTheDocument();
            expect(screen.getByText(/1/i)).toBeInTheDocument();
        });

        const closeButton = screen.getByText(/Close/i);
        fireEvent.click(closeButton);

        expect(screen.queryByText(/User1/i)).not.toBeInTheDocument();
    });
});
