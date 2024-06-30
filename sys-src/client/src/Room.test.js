import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import Room from './Room';

// Mock socket.io-client
const mockSocket = {
    on: jest.fn(),
    emit: jest.fn(),
    off: jest.fn(),
};

describe('Room Component', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('renders initial room view', () => {
        render(<Room socket={mockSocket} lobbyId="testLobby" />);
        expect(screen.getByText(/Room: testLobby/i)).toBeInTheDocument();
        expect(screen.getByText(/Connected Clients:/i)).toBeInTheDocument();
    });

    test('updates client list', async () => {
        render(<Room socket={mockSocket} lobbyId="testLobby" />);
        
        // Simulate receiving an updated client list
        mockSocket.on.mock.calls.forEach(([event, handler]) => {
            if (event === 'updateClients') {
                handler(['client1', 'client2']);
            }
        });

        await waitFor(() => {
            expect(screen.getByText(/client1/i)).toBeInTheDocument();
            expect(screen.getByText(/client2/i)).toBeInTheDocument();
        });
    });

    test('changes target size', () => {
        render(<Room socket={mockSocket} lobbyId="testLobby" />);
        
        const input = screen.getByLabelText(/Target Size \(px\):/i);
        fireEvent.change(input, { target: { value: 40 } });

        expect(input.value).toBe('40');
    });

    test('starts game with two clients', async () => {
        render(<Room socket={mockSocket} lobbyId="testLobby" />);

        // Simulate receiving an updated client list with two clients
        mockSocket.on.mock.calls.forEach(([event, handler]) => {
            if (event === 'updateClients') {
                handler(['client1', 'client2']);
            }
        });

        await waitFor(() => {
            expect(screen.getByText(/client1/i)).toBeInTheDocument();
            expect(screen.getByText(/client2/i)).toBeInTheDocument();
        });

        const input = screen.getByLabelText(/Target Size \(px\):/i);
        fireEvent.change(input, { target: { value: 40 } });

        const button = screen.getByText(/Start Game/i);
        fireEvent.click(button);

        expect(mockSocket.emit).toHaveBeenCalledWith('startGame', { lobbyId: 'testLobby', targetSize: 40 });
    });
});
