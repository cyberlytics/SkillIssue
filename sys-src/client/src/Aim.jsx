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
    const [totalClicks, setTotalClicks] = useState(0);
    const [hits, setHits] = useState(0);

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
            setGameStarted(false);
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

        if (!gameStarted) return; // Prevent clicks before the game starts

        setTotalClicks(prev => prev + 1); // Increment total clicks

        setNumbers((prevNumbers) => {
            const newCounter = prevNumbers.counter + 1;
            if (newCounter < maxTargetCount) {
                setHits(prev => prev + 1); // Increment hits for target clicks
                return { ...positions[newCounter], counter: newCounter };
            } else {
                setStopTime(Date.now());
                if (winner === null) {
                    sendWin(socket.id);
                }
                setHits(prev => prev + 1); // Increment hits for target clicks
                return { ...prevNumbers, counter: newCounter };
            }
        });
    };

    const handleMapClick = () => {
        if (!gameStarted) return; // Prevent clicks before the game starts
        setTotalClicks(prev => prev + 1); // Increment total clicks for map clicks
    };

    const sendWin = () => {
        socket.emit('sendWinner', lobbyId, socket.id);
    }

    const accuracy = totalClicks > 0 ? ((hits / totalClicks) * 100).toFixed(2) : 0;

    return (
        <div className="layout">
            {winner && <p className='winner'>{winner} won!</p>}
            <div className='overlayWrapper'>
                <Timer start={startTime} stop={stopTime} />
                <p className='details'>{numbers.counter} Hits</p>
                <p className='details'>Accuracy: {accuracy}%</p>
            </div>
            {countdown > 0 ? (
                <p style={{
                    fontSize: '30px'
                }}>
                    Game starts in: {countdown} seconds</p>
            ) : (
                <div className="map" onClick={handleMapClick}>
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
