import './Aim.css'
import {useEffect, useState} from "react";

function Aim() {
    // State to hold the random numbers
    const [numbers, setNumbers] = useState({ number1: 0, number2: 0 });

    // Function to generate two random numbers between 30 and 870
    const generateRandomNumbers = () => {
        const min = 30;
        const max = 870;
        const number1 = Math.floor(Math.random() * (max - min + 1)) + min;
        const number2 = Math.floor(Math.random() * (max - min + 1)) + min;
        return { number1, number2 };
    };

    // Generate random numbers once when the component mounts
    useEffect(() => {
        setNumbers(generateRandomNumbers());
    }, []);

    // Function to handle click on the target
    const handleClick = () => {
        setNumbers(generateRandomNumbers());
    };

    return (
        <div className="layout">
            <h1 className="timer">Hier würde der Timer stehen!</h1>
            <p>Random Number 1 (left): {numbers.number1}px</p>
            <p>Random Number 2 (top): {numbers.number2}px</p>
            <div className="map">
                <div
                    className="target"
                    style={{
                        left: `${numbers.number1}px`,
                        top: `${numbers.number2}px`,
                        position: 'absolute'  // Ensure the target is positioned absolutely
                    }}
                    onClick={handleClick}  // Add onClick event handler
                ></div>
            </div>
        </div>
    );
}

export default Aim;
