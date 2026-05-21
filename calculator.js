const add = (a, b) => a + b;
const sub = (a, b) => a - b;
const mul = (a, b) => a * b;
const div = (a, b) => a / b;

let continueCalculation = true;
 {
let firstNumber = prompt("Enter the first number:");

while (firstNumber === null || firstNumber.trim() === "" || isNaN(firstNumber)) {
console.log("Wrong input. Enter a number.");
firstNumber = prompt("Enter the first number:");
}

let secondNumber = prompt("Enter the second number:");

while (secondNumber === null || secondNumber.trim() === "" || isNaN(secondNumber)) {
console.log("Wrong input. Enter a number.");
secondNumber = prompt("Enter the second number:");
}

let operator;

do {
operator = prompt("Enter an operator: +, -, *, /");
if (operator !== "+" && operator !== "-" && operator !== "*" && operator !== "/") {
console.log("Wrong operator. Enter only +, -, * or /.");
}
} while (operator !== "+" && operator !== "-" && operator !== "*" && operator !== "/");

const num1 = Number(firstNumber);
const num2 = Number(secondNumber);

if (operator === "+") {
console.log("Result: " + add(num1, num2));
} else if (operator === "-") {
console.log("Result: " + sub(num1, num2));
} else if (operator === "*") {
console.log("Result: " + mul(num1, num2));
} else {
console.log("Result: " + div(num1, num2));
}

continueCalculation = confirm("Do you want to perform another calculation?");

}