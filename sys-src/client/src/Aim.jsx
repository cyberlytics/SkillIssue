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
    const [targetSize, setTargetSize] = useState(30);

    useEffect(() => {
        const handleSetPattern = (positionsServer) => {
            setPositions(positionsServer);
            setNumbers({ ...positionsServer[0], counter: 0 });
        };

        const handleGameState = (gameState) => {
            console.log('Received target size gameState:', gameState.targetSize);
            setTargetSize(gameState.targetSize);
        };

        socket.on('setPattern', handleSetPattern);
        socket.emit('getPattern', lobbyId);


        socket.on('setGameState', handleGameState);
        socket.emit('getGameState', lobbyId);


        const handleGiveWin = (winnerId) => {
            setWinner(winnerId);
            setStopTime(Date.now());
            setGameStarted(false);
        };

        function scrollToMap() {
            const mapElement = document.querySelector('.map');
            mapElement.scrollIntoView({ behavior: 'auto', block: 'center' });
        }

        socket.on('giveWin', handleGiveWin);

        let countdownStartTime = Date.now();

        const countdownAnimation = () => {
            const elapsed = (Date.now() - countdownStartTime) / 1000;
            const remainingTime = Math.max(5 - elapsed, 0);

            setCountdown(remainingTime.toFixed(2));

            if (remainingTime > 0) {
                requestAnimationFrame(countdownAnimation);
            } else {
                setGameStarted(true);
                scrollToMap();
                setStartTime(Date.now());
            }
        };

        requestAnimationFrame(countdownAnimation);

        return () => {
            socket.off('setPattern', handleSetPattern);
            socket.off('gameState', handleGameState);
            socket.off('giveWin', handleGiveWin);
        };
    }, [socket, lobbyId]);

    const handleClick = () => {
        if (!startTime) {
            setStartTime(Date.now());
        }

        if (!gameStarted) return;

        setTotalClicks(prev => prev + 1);

        setNumbers((prevNumbers) => {
            const newCounter = prevNumbers.counter + 1;
            if (newCounter < maxTargetCount) {
                setHits(prev => prev + 1);
                return { ...positions[newCounter], counter: newCounter };
            } else {
                setStopTime(Date.now());
                if (winner === null) {
                    console.log('Sending winner:', socket.id);
                    sendWin(socket.id);
                }
                setHits(prev => prev + 1);
                return { ...prevNumbers, counter: newCounter };
            }
        });
    };

    const handleMapClick = () => {
        if (!gameStarted) return;
        setTotalClicks(prev => prev + 1);
    };

    const sendWin = () => {
        console.log('Emitting sendWinner event');
        socket.emit('sendWinner', lobbyId, socket.id);
    };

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
                <p style={{ fontSize: '30px' }}>
                    Game starts in: {countdown} seconds
                </p>
            ) : (
                <div className="map" data-testid="map" onClick={handleMapClick}>
                    <div
                        className="target"
                        data-testid="target"
                        style={{
                            left: `${numbers.number1}px`,
                            top: `${numbers.number2}px`,
                            position: 'relative',
                            display: numbers.counter >= maxTargetCount ? 'none' : 'block',
                            width: `${targetSize}px`,
                            height: `${targetSize}px`,
                        }}
                        onClick={numbers.counter < maxTargetCount ? handleClick : null}
                    ></div>
                </div>
            )}
        </div>
    );
};

export default Aim;
