import React, { useEffect, useState } from 'react';

function Timer({ start, stop }) {
    const [elapsedTime, setElapsedTime] = useState(0);

    useEffect(() => {
        let animationFrameId;
        let startTimestamp = start;

        const updateTimer = () => {
            if (startTimestamp && !stop) {
                setElapsedTime(Date.now() - startTimestamp);
                animationFrameId = requestAnimationFrame(updateTimer);
            } else if (stop) {
                setElapsedTime(stop - startTimestamp);
            }
        };

        if (start) {
            startTimestamp = start;
            animationFrameId = requestAnimationFrame(updateTimer);
        }

        return () => {
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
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
