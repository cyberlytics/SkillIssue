import React, { useEffect, useState } from 'react';
import './Aim.css';
import Timer from './Timer';


const Aim = ({ socket, lobbyId }) => {
    const maxTargetCount = 10;
    const [numbers, setNumbers] = useState({ number1: 0, number2: 0, counter: -1 });
    const [startTime, setStartTime] = useState(null);
    const [stopTime, setStopTime] = useState(null);
    const [positions, setPositions] = useState([]);
    const [winner, setWinner] = useState(null);
    const [countdown, setCountdown] = useState(5);
    const [gameStarted, setGameStarted] = useState(false);

    useEffect(() => {
        const handleSetPattern = (positionsServer) => {
            setPositions(positionsServer);
            setNumbers({ ...positionsServer[0], counter: 0 });
        };

        socket.on('setPattern', handleSetPattern);
        socket.emit('getPattern', lobbyId);


        const handleGiveWin = (winnerId) => {
            setWinner(winnerId);
            setStopTime(Date.now());
        };

        socket.on('giveWin', handleGiveWin);

        let countdownStartTime = Date.now();

        const countdownAnimation = () => {
            const elapsed = (Date.now() - countdownStartTime) / 1000;
            const remainingTime = Math.max(5 - elapsed, 0);

            setCountdown(remainingTime.toFixed(2)); // Update the countdown timer

            if (remainingTime > 0) {
                requestAnimationFrame(countdownAnimation);
            } else {
                setGameStarted(true); // Start the game
                setStartTime(Date.now()); // Start the game timer
            }
        };

        requestAnimationFrame(countdownAnimation);

        return () => {
            socket.off('setPattern', handleSetPattern);
            socket.off('giveWin', handleGiveWin);
        };
    }, [socket, lobbyId]);

    const handleClick = () => {
        if (!startTime) {
            setStartTime(Date.now());
        }
        setNumbers((prevNumbers) => {
            const newCounter = prevNumbers.counter + 1;
            if (newCounter < maxTargetCount) {
                return { ...positions[newCounter], counter: newCounter };
            } else {
                setStopTime(Date.now());
                if (winner === null) {
                    sendWin(socket.id);
                }
                return { ...prevNumbers, counter: newCounter };
            }
        });
    };

    const sendWin = () => {
        socket.emit('sendWinner', lobbyId, socket.id);
    }

    return (
        <div className="layout">
            {winner && <p
                style={{
                    fontSize: '40px',
                    fontWeight: 'bold',
                    color: 'red'
                }}
            >{winner} won!</p>}
            <Timer start={startTime} stop={stopTime} />
            <p>Random Number 1 (left): {numbers.number1}px</p>
            <p>Random Number 2 (top): {numbers.number2}px</p>
            <p>Counter: {numbers.counter}</p>
            {countdown > 0 ? (
                <p>Game starts in: {countdown} seconds</p>
            ) : (
                <div className="map">
                    <div
                        className="target"
                        style={{
                            left: `${numbers.number1}px`,
                            top: `${numbers.number2}px`,
                            position: 'relative',
                            display: numbers.counter >= maxTargetCount ? 'none' : 'block'
                        }}
                        onClick={numbers.counter < maxTargetCount ? handleClick : null}
                    ></div>
                </div>
            )}
        </div>
    );
};

export default Aim;
