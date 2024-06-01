import './Aim.css'
import {useEffect, useState} from "react";

function Aim() {
    // State to hold the random numbers
    const [numbers, setNumbers] = useState({ number1: 0, number2: 0, counter: -1 });
    const maxTargetCount = 10;

    // Function to generate two random numbers between 30 and 870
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

    // Generate random numbers once when the component mounts
    useEffect(() => {
        setNumbers(generateRandomNumbers(-1));
    }, []);

    // Function to handle click on the target
    const handleClick = () => {
        setNumbers((prevNumbers) => generateRandomNumbers(prevNumbers.counter));
    };

    return (
        <div className="layout">
            <h1 className="timer">Hier würde der Timer stehen!</h1>
            <p>Random Number 1 (left): {numbers.number1}px</p>
            <p>Random Number 2 (top): {numbers.number2}px</p>
            <p>Counter: {numbers.counter}</p>
            <div className="map">
                <div
                    className="target"
                    style={{
                        left: `${numbers.number1}px`,
                        top: `${numbers.number2}px`,
                        position: 'relative'
                    }}
                    onClick={handleClick}
                ></div>
            </div>
        </div>
    );
}

export default Aim;
