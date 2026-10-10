// Variables to compute the time the user will spend playing a session
let gameStartTime = 0;
let gameEndTime = 0;
let gameTimeUsed = 0;

// Timer for questions7
let questionTimeout = null;

// Access the input from the DOM
const textbox = document.getElementById("answer");
	
// Listen for key presses inside the textbox
textbox.addEventListener("keydown", function(event) {
	if (event.key === "Enter") {
		event.preventDefault(); // Prevent default behavior (like reloading the page)
		userAnswer = Number(textbox.value);
		checkAnswer(firstNumber, secondNumber, userAnswer);
	}
});

class CountdownTimer {
	constructor(displayElement, timeforQuestions, onComplete = null) {
		this.displayElement = displayElement;
		this.duration = timeforQuestions * 1000;
		this.endTime = 0;
		this.interval = null;
		this.isRunning = false;
		this.onComplete = onComplete;
		this.remaining = this.duration;
	}
	
	formatTime(milliseconds) {
		const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
		const minutes = Math.floor((totalSeconds % 3600) / 60);
		const seconds = totalSeconds % 60;
		
		const pad = (value) => String(value).padStart(2, "0");

		return `${pad(minutes)}:${pad(seconds)}`;
	}
	
	updateDisplay() {
		this.remaining = Math.max(0, this.endTime - performance.now());
		this.displayElement.textContent = this.formatTime(this.remaining);
	}
	
	tick() {
		this.remaining = this.endTime - performance.now();

		if (this.remaining <= 0) {
			this.stop();
			this.displayElement.textContent = "00:00";
			this.updateDisplay();

			if (typeof this.onComplete === "function") {
				this.onComplete();
			}
		} else {
			this.updateDisplay();
		}
	}
	
	start() {
		if (this.isRunning) return;

		this.isRunning = true;
		this.endTime = performance.now() + this.duration;

		// Update immediately so there's no 1-second lag on start
		this.updateDisplay();

		this.interval = setInterval(() => {
			this.tick();
		}, 100); // Check more frequently (every 100ms) for smooth updates without skipping
	}
	
	pause() {
		if (!this.isRunning) return;
		this.isRunning = false;
		clearInterval(this.interval);
		this.interval = null;
		this.duration = Math.max(0, this.endTime - performance.now());
	}
	
	stop() {
		this.isRunning = false;
		clearInterval(this.interval);
		this.interval = null;
	}
	
	reset() {
		this.stop();
		this.remaining = this.duration;
		this.start();
		this.updateDisplay();
	}
}

function handleTimeUp() {
    // Display the correct answer
	const correctAnswer = firstNumber * secondNumber;
    document.getElementById("feedback").textContent = `Times up! ${firstNumber} × ${secondNumber} = ${correctAnswer}`;
	
	// If the time is up, wait for 3 seconds
	if (clock1.remaining == 0) {
		questionTimeout = setTimeout(() => {
			// Clear the feedback content
			document.getElementById("feedback").textContent = ""
			
			// Clear the answer field
			document.getElementById("answer").value = "";
			
			// Generate numbers
			generateNumbers();
			
			// Start the clock
			clock1.start();
			
			// Increment the question tracker by 1
			questionTracker = questionTracker + 1;
			
			// Display the question progress to the user
			document.getElementById("question-progress").textContent = `Question ${questionTracker} of ${questionNumber}`;
			
			// Update the progress bar
			updateProgressBar(questionTracker, questionNumber);
			
			// End the game
			if (questionTracker > questionNumber) {
				showResultsScreen()
			}
		}, 3000);
	}    
}

function showResultsScreen() {
	// Stop the clock
	clock1.stop();
	
	// Record when the game finishes
    gameEndTime = performance.now();

    // Calculate elapsed time in milliseconds
    gameTimeUsed = gameEndTime - gameStartTime;

    // Convert milliseconds to seconds
    const timeUsedInSeconds = Math.floor(gameTimeUsed / 1000);
	
	// Display the time spent playing the game
	const timeSpent = document.getElementById("time-spent");
	timeSpent.textContent = formatTime(timeUsedInSeconds);
	
	const heading = document.getElementById("final-score");
    heading.textContent = score + " / " + questionNumber;
	
	const correct = document.getElementById("correct-count");
	correct.textContent = score;
	
	const incorrect = document.getElementById("incorrect-count");
	incorrect.textContent = questionNumber - score;
	
	const accuracy = Math.round((score / questionNumber) * 100);
	document.getElementById("accuracy").textContent = accuracy + "%";
	
    // Hide the game screen
    document.getElementById("game-screen")
        .classList.remove("active");

    // Show the results screen
    document.getElementById("results-screen")
        .classList.add("active");
}

// Format the time to seconds and minutes
function formatTime(timeInSeconds) {
	const milliseconds = timeInSeconds * 1000;
	const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	const seconds = totalSeconds % 60;
	
	const pad = (value) => String(value).padStart(2, "0");

	return `${pad(minutes)}:${pad(seconds)}`;
}

function showPanel(panelId) {
    // Hide all panels
    document.querySelectorAll(".menu-panel").forEach(panel => {
        panel.classList.remove("active");
    });

    // Display the selected panel
    const selectedPanel = document.getElementById(panelId);

	// Add the active class to the selected panel to make it display
    if (selectedPanel) {
        selectedPanel.classList.add("active");
    }
}

function resetValues() {
	// Reset the score to zero
	score = 0;
	
	// Select the paragraph by its ID and change its content
	textbox.value = "";
	
	// Display the score
	document.getElementById("score").textContent = score;
	
	// Reset the question tracker
	questionTracker = 1;
	
	// Get the limit of questions
	const questionLimit = document.getElementById("questions");
	
	// Get the question number
	questionNumber = Number(questionLimit.value);
	
	// Update the progress bar
	updateProgressBar(questionTracker, questionNumber);
	
	// Update the question progress
	document.getElementById("question-progress").textContent = `Question ${questionTracker} of ${questionNumber}`;
}

function showMainMenu() {
	// Reset the values
	resetValues();
	
	// Display the introduction screen
	document.getElementById("intro-screen").classList.add("active");
	
	// Hide the game screen	
    document.getElementById("game-screen").classList.remove("active");

	// Hide the results screen
    document.getElementById("results-screen").classList.remove("active");

    // Hide any open introduction panels.
    document.querySelectorAll(".menu-panel").forEach(panel => {
        panel.classList.remove("active");
    });
}

function backToMainMenu() {
	// Stop the clock
	clock1.stop();
	
	// Check whether a timeout exists
	if (questionTimeout !== null) {
		// Cancel the timeout associated with this ID
        clearTimeout(questionTimeout);
		
		// Reset the variable
        questionTimeout = null;
    }
	
	// Show the main menu
	showMainMenu();
}

function getRandomIntInclusive(min, max) {
	const minCeiled = Math.ceil(min);
	const maxFloored = Math.floor(max);
	
	// The maximum is inclusive and the minimum is inclusive
	return Math.floor(Math.random() * (maxFloored - minCeiled + 1) + minCeiled); 
}

function generateNumbers() {
	// Get the value of the lower limit
	const lower_limit = document.getElementById("lower_limit");
	const lowerLimit = Number(lower_limit.value);
	
	// Get the value of the upper limit
	const upper_limit = document.getElementById("upper_limit");
	const upperLimit = Number(upper_limit.value);
	
	// Generate the first number
	firstNumber = getRandomIntInclusive(lowerLimit, upperLimit);
	
	const spanNumberOne = document.getElementById("number1");
	spanNumberOne.textContent = firstNumber;
	
	// Generate the second number
	secondNumber = getRandomIntInclusive(lowerLimit, upperLimit);
	
	const spanNumberTwo = document.getElementById("number2");
	spanNumberTwo.textContent = secondNumber;
}

function updateProgressBar(currentQuestion, totalQuestions) {
	// Get the progress bar
    const progressBar = document.getElementById("progress-bar");

	// Calculate the percentage
    const percentage = (currentQuestion / totalQuestions) * 100;

	// Expand the progress bar proportionally
    progressBar.style.width = percentage + "%";
}

function checkAnswer(firstNumber, secondNumber, userAnswer) {
	if ((firstNumber * secondNumber) == userAnswer) {
		document.getElementById("feedback").textContent = `Correct! ${firstNumber} × ${secondNumber} = ${userAnswer}`;
		
		// Increment the score by 1
		score = score + 1;
		
		// Select the paragraph by its ID and change its content
		document.getElementById("score").textContent = score;
	} else {
		// Find the correct answer
		const correctAnswer = firstNumber * secondNumber;
		
		// Display feedback to the user
		document.getElementById("feedback").textContent = `Wrong! ${firstNumber} × ${secondNumber} = ${correctAnswer}`;
	}
	
	// Stop the clock
	clock1.stop();
	
	questionTimeout = setTimeout(() => {
		// Clear the feedback and answer areas
		document.getElementById("feedback").textContent = ""
		document.getElementById("answer").value = "";
		
		// Generate numbers
		generateNumbers();
		
		// Reset the clock
		clock1.reset();
		
		// Increment the question tracker
		questionTracker = questionTracker + 1;
		
		// Display the progress report
		document.getElementById("question-progress").textContent = `Question ${questionTracker} of ${questionNumber}`;
		
		// Update the progress bar
		updateProgressBar(questionTracker, questionNumber);
		
		// End the game
		if (questionTracker > questionNumber) {
			showResultsScreen()
		}
	}, 2000);
}

function startGame() {
	// Display the introduction screen
    document.getElementById("intro-screen").classList.remove("active");

	// Display the game screen
    document.getElementById("game-screen").classList.add("active");
		
	// Record when the game starts
    gameStartTime = performance.now();
	
	// Initialize the score
	score = 0;

	// Get the dropdown element
	const timeLimit = document.getElementById("time_limit");

	// Get the currently selected value
	const timeforQuestions = Number(timeLimit.value);
	
	// Find the paragraph element by its ID
    var paragraph = document.getElementById("timer");
	
	// Display the time
	paragraph.textContent = formatTime(timeforQuestions);
	
	// Generate the numbers
	generateNumbers();
	
	// Initialize the question tracker
	questionTracker = 1;
	
	// Get the limit of the questions
	const questionLimit = document.getElementById("questions");
	
	// Get the question number
	questionNumber = Number(questionLimit.value);
	
	// Update the progress bar
	updateProgressBar(questionTracker, questionNumber);
	
	// Initialize the clock
	clock1 = new CountdownTimer(
		paragraph,
		timeforQuestions,
		() => {
			handleTimeUp();
		}
	);

	// Start the clock
	clock1.start();
	
	// Clear the value of the text box
	textbox.value = "";
}

function playAgain() {
	// Reset the values
	resetValues();
	
	// Display the game screen
	document.getElementById("game-screen").classList.add("active");

	// Hide the results screen
    document.getElementById("results-screen").classList.remove("active");
		
	// Start the clock
	clock1.start();
	
	// Record when the game starts
    gameStartTime = performance.now();
}