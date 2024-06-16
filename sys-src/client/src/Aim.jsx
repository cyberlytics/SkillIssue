import React, { useEffect, useState } from 'react';
import './Aim.css';
import Timer from './Timer';


const Aim = ({ socket, lobbyId }) => {
    const maxTargetCount = 10;
    const [numbers, setNumbers] = useState({ number1: 0, number2: 0, counter: -1 });
    const [startTime, setStartTime] = useState(null);
    const [stopTime, setStopTime] = useState(null);
    const [positions, setPositions] = useState([]); // State to hold the target positions

    useEffect(() => {
        const handleSetPattern = (positionsServer) => {
            setPositions(positionsServer);
            console.log('pattern generated', positionsServer);
            setNumbers({ ...positionsServer[0], counter: 0 });
        };

        socket.on('setPattern', handleSetPattern);
        socket.emit('getPattern', lobbyId);

        return () => {
            socket.off('setPattern', handleSetPattern);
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
                return { ...prevNumbers, counter: newCounter };
            }
        });
    };

    return (
        <div className="layout">
            <Timer start={startTime} stop={stopTime} />
            <p>Random Number 1 (left): {numbers.number1}px</p>
            <p>Random Number 2 (top): {numbers.number2}px</p>
            <p>Counter: {numbers.counter}</p>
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
        </div>
    );
};

export default Aim;
