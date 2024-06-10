import './Aim.css'
import Timer from './Timer.jsx'
import {useEffect, useState} from "react";

function Aim() {
    //Target Anzahl und Position
    const maxTargetCount = 10;
    const [numbers, setNumbers] = useState({ number1: 0, number2: 0, counter: -1 });


    //Timer
    const [startTime, setStartTime] = useState(null);
    const [stopTime, setStopTime] = useState(null);

    // Random Position mit max werten
    const generateRandomNumbers = (currentCounter) => {
        const max1 = 875;
        const max2 = 575;
        if (currentCounter < maxTargetCount) {
            const number1 = Math.floor(Math.random() * max1);
            const number2 = Math.floor(Math.random() * max2);
            return { number1, number2, counter: currentCounter + 1};
        } else {
            return {number1: 0, number2: 0, counter: currentCounter};
        }
    };

    // Random Pos am Anfang
    useEffect(() => {
        setNumbers(generateRandomNumbers(-1));
    }, []);

    // OnClick neue Position
    const handleClick = () => {
        if (!startTime) {
            setStartTime(Date.now());
        }
        setNumbers((prevNumbers) => {
            const newNumbers = generateRandomNumbers(prevNumbers.counter);
            //Timer Stoppen
            if (newNumbers.counter === maxTargetCount) {
                setStopTime(Date.now());
            }
            return newNumbers;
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
}

export default Aim;
