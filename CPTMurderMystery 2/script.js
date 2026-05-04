//AI help for debugging used throughout the code
//list of words that can be chosen
const allWords = ["blaze", "cramp", "drift", "stone", "chime", "glove", "pouch", "ladle", "blink", "clasp", "brisk", "tread", "hinge", "gloom", "flare", "skate", "snare", "latch", "prism"];
const letters = [..."abcdefghijklmnopqrstuvwxyz"];

let word = localStorage.getItem("randomWord");

//choosing the specific word for the code
function initializeWord() {
    if (!word) {
        const index = Math.floor(Math.random() * allWords.length);
        word = allWords[index];
        localStorage.setItem("randomWord", word);
    }
}

// navigation between game page and room by clicking on the buttons
//.entries method to loop over the object's key-value pairs.
function setupRoomNavigation(buttons) {
    Object.entries(buttons).forEach(([id, page]) => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('click', () => goToNextPage(page));
        }
    });
}
// Navigation function
function goToNextPage(nextPage) {
    window.location.href = nextPage;
}
//array.from() is used to convert the HTMLCollection object into an array, so that we can use the forEach() method to loop over the elements
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from
// this website taught me how to use Array.from() to create an array from the disappearElements object
// ---------- DISAPPEARING ELEMENTS ----------
function setupDisappearingElements() {
    const elements = Array.from(document.getElementsByClassName('disappear'));
    elements.forEach(el => {
        el.addEventListener('click', () => el.style.display = 'none');
    });
}

// Handle directions button and scroll
//NEED TO CHANGE SCROLL TO NOT BE A GIF
//shoudl call this function for each page so that the directions will show up in a scroll each itme

function setupDirectionToggle() {
    const directionButton = document.getElementById("directions");
    const scrollDiv = document.getElementById("scroll");
    if (directionButton && scrollDiv) {
        scrollDiv.style.display = "none";
        directionButton.onclick = () => {
            scrollDiv.style.display = scrollDiv.style.display === "none" ? "block" : "none";
        };
    }
}

function displaySecretWord() {
    const answerElement = document.getElementById("answer");
    if (answerElement) {
        answerElement.textContent = localStorage.getItem("randomWord");
    }
}
function enterCode() {
    let code = prompt("What is the secret code?");
    if (!code) return;
    code = code.split("");
    let count = compareCode(code);
    document.getElementById("count").textContent = count + " letters are incorrect";
    if (count == 0)
        window.location.href = "decoder.html";
}

// ------------------------- CPT REQUIREMENT -------------------------
function compareCode(code) {
    let count = 0;
    for (let i = 0; i < word.length; i++) {
        if (word[i] != code[i])
            count++;
    }
    return count;
}
// this checks the code that the user enters and compares it to the word
//the function .split is used to split the string into an array of characters to check each letter with the corresponding letter in the code



function hideLetter(id, roomNum) {
    //these are the positions the letters are hiding behind the objects
    const positions = [
        { top: '20%', left: '34%' },
        { top: '17%', left: '60%' },
        { top: '64%', left: '34%' },
        { top: '67%', left: '59%' }
    ];

    const letter = document.getElementById(id);
    const randPos = positions[Math.floor(Math.random() * positions.length)];
    const storedWord = localStorage.getItem("randomWord");

    letter.textContent = storedWord.charAt(roomNum - 1);
    letter.style.position = 'absolute';
    letter.style.top = randPos.top;
    letter.style.left = randPos.left;
}

function setupHiddenLetters() {
    for (let i = 1; i <= 5; i++) {
        //`room${i}Let`; will allow us to use the same function for all the rooms
        const letterId = `room${i}Let`;
        if (document.getElementById(letterId)) hideLetter(letterId, i);
    }
}

//this is allowing the characters to be clicked on and the description to be displayed
//.entries method to loop over the object's key-value pairs.
function setupCharacterClicks(characterMap, descriptions) {
    Object.entries(characterMap).forEach(([id, name]) => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener("click", () => {
                document.getElementById("suspectName").textContent = name;
                document.getElementById("suspectDescription").textContent = descriptions[name];
            });
        }
    });
}

//assinging two objects to each character
//AI help for idealizing this function
function assignObjects() {

    let weapon = null;
    const characters = ["Ms. Pink", "Lady Red", "Mr. Blue", "Colonel's Brother"];
    const objects = ["rope", "lighter", "wallet", "locket"];
    //.flatMap will allow us to create a new array with the same objects but twice
    const objectPool = objects.flatMap(o => [o, o]);
    let assignments = {};
    //this is the shuffled version of the object pool using the fisher-yates shuffle algorithm
    //logic behind this: https://www.youtube.com/watch?v=5M3sA25n47E, it starts from the end of the array and swaps the last element with a random element before it, then it moves to the second last element and swaps it with a random element before it, and so on until it reaches the first element
    const shuffle = arr => {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    };
    // Randomly select the killer and the object they left in the escape room
    const chosenIndex = [Math.floor(Math.random() * characters.length)];
    const killer = characters[chosenIndex];
   
    // Ensure each character gets two unique objects his loop keeps running until a valid assignment is made.

    //Valid is whenevery character is assigned two different objects, and there are enough objects in the pool to do this.
    let valid = false;
    while (!valid) {
        valid = true;
        shuffle(objectPool);
        //creating a copy of the object pool so that we can modify it without affecting the original
        let tempPool = [...objectPool];
        //This will hold the result of assignments in the form- {character: [object1, object2]}
        assignments = {};

        //This loop will iterate over each character and assign them two unique objects from the pool.
        //.pop() will remove the last element from the array and return it.
        //.findIndex() will return the index of the first element in the array to make sure that the object is not the same as the one already assigned to the character.
        for (const char of characters) {
            const obj1 = tempPool.pop();
            const obj2Index = tempPool.findIndex(o => o !== obj1);
            //if its not unique then it will break out of the loop and start over
            if (obj2Index === -1) {
                valid = false;
                break;
            }
            //if its unique then it will remove the object from the pool and assign it to the character
            const obj2 = tempPool.splice(obj2Index, 1)[0];
            assignments[char] = [obj1, obj2];

            //if the character is the killer then it will assign the object to the weapon variable to later dipslay in the escape room
            if (char === killer) {
                weapon = obj1;
            }
        }
        //this is being displayed in the escape room
        if (document.getElementById('weaponContainer')) {
            displayWeapon(weapon);
        }
        return assignments;

    }
}

//displaying the weapon in the escape room
function displayWeapon(weapon) {
    const imageName = weapon + ".png";
    const img = document.createElement('img');
    img.src = imageName;
    img.alt = weapon;
    img.style.maxWidth = '100px';

    const container = document.getElementById('weaponContainer');
    container.innerHTML = '';
    container.appendChild(img);
    img.addEventListener('click', function() {
        goToNextPage('colorkey.html'); // replace 'nextpage.html' with your actual page
    });
}

//this is allowing the characters to be clicked on and the description to be displayed
function setupObjectAssignmentUI(assignments, characterMap, descriptions) {
    //.entries method to loop over the object's key-value pairs.
    Object.entries(characterMap).forEach(([id, name]) => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener("click", () => {
                document.getElementById("suspectName").textContent = name;
                document.getElementById("suspectDescription").textContent = descriptions[name];
                //after clicking on the character it will display the objects that are assigned to them underneath
                //above is already written so should we get rid of?
                const objList = document.getElementById("objectsList");
                objList.innerHTML = "";
                assignments[name].forEach(obj => {
                    const li = document.createElement("li");
                    li.textContent = obj;
                    objList.appendChild(li);
                });
            });
        }
    });
}

//AI help as resource for this function
function setupCipherPuzzle() {
    document.getElementById("word").textContent = `"${word}"`;
    //word found in rooms will be decoded

    document.getElementById("decodeBtn").addEventListener("click", () => {
        const input = document.getElementById("cipherInput").value;
        //.trim() will remove any whitespace from the beginning and end of the string
        const numbers = input.trim().split(/\s+/);
        const decoded = numbers.map(num => {
            //parseInt() will convert the string to an integer
            const n = parseInt(num);
            //if the number, or typed in value is not between 1 and 26 then it will return a question mark
            //.fromCharCode() will convert the number to a character according to the ASCII table, so since A is 65 in ASCII, 64 + n will give us the correct letter
            return (!isNaN(n) && n >= 1 && n <= 26) ? String.fromCharCode(64 + n) : '?';
        }).join('');
        const escapeButton = document.getElementById("escapeButton");
        const display = document.getElementById("message");
        //checking if the decoded word is right, and will display the message accordingly, and escape room button
        if (decoded.toUpperCase() === word.toUpperCase()) {
            display.innerHTML = `Correct! The decoded word is: <strong>${decoded}</strong> Now click on the escape button to continue to the escape room!`;
            escapeButton.style.display = "block";
        } else {
            display.innerHTML = `Incorrect. You decoded: <strong>${decoded}</strong>`;
            escapeButton.style.display = "none";
        }
    });

    setupAlphabetTable();
}

//displaying the alphabet table to see the corresponding letters to the numbers
function setupAlphabetTable() {
    const alphaButton = document.getElementById("alphabetButton");
    const alphaTable = document.getElementById("alphabetTable");
    if (alphaButton && alphaTable) {
        let tableHTML = "<table><tr><th>Number</th><th>Letter</th></tr>";
        //looping through the alphabet and displaying the corresponding letters to the numbers
        for (let i = 1; i <= 26; i++) {
            tableHTML += `<tr><td>${i}</td><td>${String.fromCharCode(64 + i)}</td></tr>`;
        }
        tableHTML += "</table>";
        alphaTable.innerHTML = tableHTML;
        alphaTable.style.display = "none";
        alphaButton.onclick = () => {
            alphaTable.style.display = alphaTable.style.display === "none" ? "block" : "none";
        };
    }
}


//AI help for this function
function setupColorKeyPuzzle() {


    const possibleColors = ['Red', 'Green', 'Blue', 'Yellow'];

    // Shuffle and pick two unique colors
    function getRandomCombo(colors) {
        const shuffled = [...colors].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, 2);
    }

    const correctCombo = getRandomCombo(possibleColors);
    console.log("Secret combo is:", correctCombo);
    //just for us to see the combo for now
    //.querySelectorAll() will return a NodeList of all elements with the class name "key"
    const keys = document.querySelectorAll('.key');
    const result = document.getElementById('displayResult');
    let selected = [];

    // Add event listeners to each key
    keys.forEach(key => {
        key.addEventListener('click', () => {
            //.dataset.color will return the value of the data-color attribute
            const color = key.dataset.color;
            //if the color is already selected then it will remove it from the selected array and remove the selected class from the key
            if (selected.includes(color)) {
                selected = selected.filter(c => c !== color);
                key.classList.remove('selected');
            } else if (selected.length < 2) {
                selected.push(color);
                key.classList.add('selected');
            }
            if (selected.length === 2) {
                const isCorrect = correctCombo.every(c => selected.includes(c));

                //check if the selected colors match the correct combo and display the message accordingly
                if (isCorrect) {
                    result.textContent = "Congratulations. You unlocked the door!";
                    // show the killer
                    killerRoom();

                } else {
                    result.textContent = "That combination doesn't work. Try again !!";
                    //if the combo is wrong then it will remove the selected class from the keys and clear the selected array after 2 seconds
                    setTimeout(() => {
                        selected = [];
                        keys.forEach(k => k.classList.remove('selected'));
                        result.textContent = "";
                    }, 2000);
                }

            }
        });
    });
}


// Initialize page-specific elements when DOM is loaded
// https://stackoverflow.com/questions/73425012/window-domcontentloaded-vs-document-domcontentloaded --> I learned to use document.addEventListener('DOMContentLoaded', function() {}) so that the script runs after the HTML is fully loaded.
document.addEventListener("DOMContentLoaded", () => {
    initializeWord();
    setupRoomNavigation({
        bathroom: "room1.html",
        kitchen: "room2.html",
        study: "room3.html",
        library: "room4.html",
        bedroom: "room5.html"
    });

    setupDisappearingElements();
    setupDirectionToggle();
    displaySecretWord();
    setupHiddenLetters();

    const characterMap = {
        character1: "Ms. Pink",
        character2: "Lady Red",
        character3: "Mr. Blue",
        character4: "Colonel's Brother"
    };

    const descriptions = {
        "Ms. Pink": "Ms. Pink is the chef of the mansion, rumors had it that her and the Colonel were having a secret affair.",
        "Lady Red": "Lady Red is the calculating widow of the Colonel. Their marriage has been very unstable for years now.",
        "Mr. Blue": "Mr. Blue is a troubled aristocrat with secrets. The colonel owed his family money. Neighbors mentioned that the two were seen constantly fighitng with eachother.",
        "Colonel's Brother": "The Colonel's Brother showed up unexpectedly shortly before the murder. They hadn't seen eachother in years and had a complicated relationship ever since their mother's death."
    };

    setupCharacterClicks(characterMap, descriptions);
    setupObjectAssignmentUI(assignObjects(), characterMap, descriptions);
    // to make sure the color key puzzle is only set up on the correct page
    if (window.location.pathname.includes("colorkey.html")) {
        setupColorKeyPuzzle();

    }
    // to make sure the cipher puzzle is only set up on the correct page
    if (window.location.pathname.includes("decoder.html")) {
        setupCipherPuzzle();

    }
});

//this is the function that will be called when the color key puzzle is solved
const roomNumber = Math.floor(Math.random() * 4);
function killerRoom() {
    const killerPages = ["pink.html", "blue.html", "red.html", "white.html"];
    goToNextPage(killerPages[roomNumber]);

}

function resetGame() {

    //  clear all localStorage :
    localStorage.clear();

    // Redirect to the start page (change to your actual start page)
    window.location.href = "index.html";
}