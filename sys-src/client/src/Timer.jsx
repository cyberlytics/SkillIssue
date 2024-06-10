import React, { useEffect, useState } from 'react';

function Timer({ start, stop }) {
    const [elapsedTime, setElapsedTime] = useState(0);
    const [intervalId, setIntervalId] = useState(null);

    useEffect(() => {
        if (start && !stop) {
            if (!intervalId) {
                const id = setInterval(() => {
                    setElapsedTime(Date.now() - start);
                }, 1000);
                setIntervalId(id);
            }
        } else if (stop) {
            if (intervalId) {
                clearInterval(intervalId);
                setIntervalId(null);
                setElapsedTime(stop - start);
            }

        }
        // Interval cleanup
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [start, stop]);

    const formatTime = (time) => {
        const totalSeconds = Math.floor(time / 1000);
        const totalMilliseconds = time % 1000;
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}.${totalMilliseconds}`;
    };

    return (
        <h1 className="timer">Timer: {formatTime(elapsedTime)}</h1>
    );
}

export default Timer;
