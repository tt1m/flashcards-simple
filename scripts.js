const decBtn = document.querySelector('#decrement');
const incBtn = document.querySelector("#increment");
const countDisplay = document.querySelector("#count");
const storedFlashcardList = JSON.parse(localStorage.getItem("flashcardList"));
const counterContainer = document.querySelector("#counter-container");
const flashcardContainer = document.querySelector("#flashcard-container");
const buttonsContainer = document.querySelector("#buttons-container");
const addMessage = document.querySelector("#add-message");
let mode = "main";
let flashcardList;
try {
    const stored = localStorage.getItem("flashcardList");
    flashcardList = stored ? JSON.parse(stored) : [];
} catch (e) {
    console.error("Failed to parse flashcardList:", e);
    flashcardList = [];
}
let count = 1;

function updateVisibility() {
    if (flashcardList.length === 0) {
        counterContainer.classList.add("hidden");
        flashcardContainer.classList.add("hidden");
        buttonsContainer.classList.add("hidden");
        editMessage.classList.remove("active");
        addMessage.classList.add("active");
        mode = "adding";
    } else {
        counterContainer.classList.remove("hidden");
        flashcardContainer.classList.remove("hidden");
        buttonsContainer.classList.remove("hidden");
        editMessage.classList.remove("active");
        addMessage.classList.remove("active");
        mode = "main";
    }
}

function editFlashcard(question, answer) {
    const currentCard = flashcardList[count - 1];
    if (!currentCard) return;

    currentCard.question = question;
    currentCard.answer = answer;

    updateDisplay();
    updateVisibility();
    renderList(flashcardList);
    localStorage.setItem("flashcardList", JSON.stringify(flashcardList));
}



function addFlashcard(question, answer) {
    const newFlashcard = { question: question, answer: answer};
    flashcardList.push(newFlashcard);
    updateDisplay();
    updateVisibility();
    renderList(flashcardList);
    localStorage.setItem("flashcardList", JSON.stringify(flashcardList));
}

function deleteFlashcard() {
    if (!(count === 1) && count === flashcardList.length ) {
        flashcardList.splice(--count, 1);
    } else {
        flashcardList.splice(count - 1, 1);
    }
    updateDisplay();
    updateVisibility();
    renderList(flashcardList);
    localStorage.setItem("flashcardList", JSON.stringify(flashcardList));
}

function deleteFlashcardIndex(index) {
    if (!(count === 1) && count === flashcardList.length ) {--count};
    flashcardList.splice(index, 1);
    updateDisplay();
    updateVisibility();
    renderList(flashcardList);
    localStorage.setItem("flashcardList", JSON.stringify(flashcardList));
}

const flashcardBtn = document.querySelector("#flashcard");
function renderFlashcard() {
    if (flashcardList.length == 0) {
        return;
    } else {
        const currentFlashcardQuestion = flashcardList[count - 1].question;
        const currentFlashcardAnswer = flashcardList[count - 1].answer;
        flashcardBtn.textContent = currentFlashcardQuestion;
        console.log(flashcardList);

        let toggle = false;
        flashcardBtn.addEventListener("click", () => {
            toggle = !toggle;
            flashcardBtn.textContent = toggle ? currentFlashcardAnswer : currentFlashcardQuestion;
            flashcardBtn.style.textDecoration = toggle ? "underline" : "none";
        })
    }
}

function updateDisplay() {
    countDisplay.textContent = count + "/" + flashcardList.length;
    renderFlashcard();
}

incBtn.addEventListener("click", () => {
    if (count >= flashcardList.length) {
        return;
    } else {
        count++;
        updateDisplay();
        updateVisibility();
        renderList(flashcardList);
    }
})

decBtn.addEventListener("click", () => {
    if (count === 1) {
        return;
    } else {
        count--;
        updateDisplay();
        updateVisibility();
        renderList(flashcardList);
    }
})

const editMessage = document.querySelector("#edit-message");
const editBtn = document.querySelector("#edit-btn");
editBtn.addEventListener("click", () => {
    const questionInput = document.querySelector("#edit-question-input");
    const answerInput = document.querySelector("#edit-answer-input");
    const currentCard = flashcardList[count - 1];

    if (!currentCard) return; // nothing to edit if no cards

    // Prefill with current card's text
    questionInput.value = currentCard.question;
    answerInput.value = currentCard.answer;

    addMessage.classList.remove("active");

    if (editMessage.classList.contains("active")) {
        editMessage.classList.remove("active");
        mode = "main";
    } else {
        editMessage.classList.add("active");
        questionInput.focus();
        mode = "editing";
    }
});


const addBtn = document.querySelector("#add-btn");
addBtn.addEventListener("click", () => {
    const questionInput = document.querySelector("#add-question-input");
    const answerInput = document.querySelector("#add-answer-input");
    questionInput.value = "";
    answerInput.value = "";
    editMessage.classList.remove("active");
    if (addMessage.classList.contains("active")) {
        addMessage.classList.remove("active");
        mode = "main";
    } else {
        addMessage.classList.add("active");
        mode = "adding";
        questionInput.focus();
    }
})

const deleteBtn = document.querySelector("#delete-btn");
deleteBtn.addEventListener("click", () => {
    deleteFlashcard();
})

document.querySelector("#add-confirm-button").addEventListener("click", () => {
    const questionInput = document.querySelector("#add-question-input");
    const answerInput = document.querySelector("#add-answer-input");
    const question = questionInput.value.trim();
    const answer = answerInput.value.trim();
    if (!question || !answer) {
        alert("Both fields have to be filled in.")
    } else {
        addFlashcard(question, answer);
        questionInput.value = "";
        answerInput.value = "";
    }
})

document.querySelector("#edit-confirm-button").addEventListener("click", () => {
    const questionInput = document.querySelector("#edit-question-input");
    const answerInput = document.querySelector("#edit-answer-input");
    const question = questionInput.value.trim();
    const answer = answerInput.value.trim();

    if (!question || !answer) {
        alert("Both fields must be filled in.");
        return;
    }

    editFlashcard(question, answer);
    editMessage.classList.remove("active");
    mode = "main";
});


document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && (editMessage.classList.contains("active") || addMessage.classList.contains("active"))) {
        e.preventDefault();
        editMessage.classList.remove("active");
        addMessage.classList.remove("active");
        mode = "main";
    }
    
    // If typing in an input/textarea, only allow Enter to confirm
    if (["INPUT", "TEXTAREA"].includes(e.target.tagName) && e.key !== "Enter") return;

    // --- Handle confirm (Enter) when not in main mode ---
    if (mode !== "main" && e.key === "Enter") {
        e.preventDefault();

        const visibleConfirmBtn = Array.from(document.querySelectorAll(".confirm-btn"))
            .find(btn => btn.offsetParent !== null); // only visible ones

        if (visibleConfirmBtn) {
            visibleConfirmBtn.click();
        }

        return; // stop here (don’t trigger other shortcuts)
    }

    // --- Main mode shortcuts ---
    if (mode === "main") {
        switch (e.key) {
            case "l":
                e.preventDefault();
                incBtn.click();
                break;
            case "j":
                e.preventDefault();
                decBtn.click();
                break;
            case " ":
                e.preventDefault();
                flashcardBtn.click();
                break;
            case "d":
                e.preventDefault();
                deleteBtn.click();
                break;
            case "s":
                e.preventDefault();
                editBtn.click();
                break;
            case "f":
                e.preventDefault();
                addBtn.click();
                break;
        }
    }
});


// localStorage.clear();
updateVisibility();
updateDisplay();















const listModeBtn = document.querySelector("#list-mode-btn");
listModeBtn.addEventListener("click", () => {
    if (document.querySelector(".container").classList.contains("active")) {
        document.querySelector(".container").classList.remove("active");
    } else {
    document.querySelector(".container").classList.add("active");
    renderList(flashcardList);
    }
});

// ----- List initialization and rendering -----
const container = document.querySelector(".container");
// const list = [
//     { question: "1", answer: "1" },
//     { question: "2", answer: "2" },
//     { question: "3", answer: "3" }
// ];

function renderList(list) {
    container.innerHTML = ""; // Clear existing items
    list.forEach((item, index) => {
        const buttons = document.createElement("button")
        buttons.textContent = "delete"
        buttons.classList.add("list-delete-button");
        buttons.dataset.index = index;
        const div = document.createElement("div");
        div.textContent = `Question: ${item.question}, Answer: ${item.answer}`;
        div.draggable = true;
        div.classList.add("draggable-item");
        div.dataset.index = index;
        div.appendChild(buttons);
        container.appendChild(div);
    });
}

renderList(flashcardList);

// ----- Dragging -----
let dragging = null;
let draggingIndex = null;

function handleDragStart(e) {
    dragging = e.target;
    draggingIndex = Number(dragging.dataset.index);
    dragging.classList.add("dragging");
    console.log("Drag start:", draggingIndex, dragging.textContent);
}

function handleDragEnd(e) {
    dragging.classList.remove("dragging");
    console.log("Drag end:", draggingIndex);
    dragging = null;
    draggingIndex = null;
}

// Attach event listeners to container children dynamically
container.addEventListener("dragstart", e => {
    if (e.target.classList.contains("draggable-item")) handleDragStart(e);
});

container.addEventListener("dragend", e => {
    if (e.target.classList.contains("draggable-item")) handleDragEnd(e);
});

// Allow dropping
document.addEventListener("dragover", e => {
    e.preventDefault();
    if (!dragging) return;

    const afterElement = getClosestElement(container, e.clientY);
    if (!afterElement) {
        container.appendChild(dragging);
    } else {
        container.insertBefore(dragging, afterElement);
    }
});

// Log the index on drop
document.addEventListener("drop", e => {
    e.preventDefault();
    if (!container.contains(e.target)) {
        renderList(flashcardList);
        return;
        }

    const afterElement = getClosestElement(container, e.clientY);
    if (!afterElement) {
        let temp = { ...flashcardList[draggingIndex]}
        flashcardList.splice(draggingIndex, 1);
        flashcardList.push(temp);
        console.log(flashcardList)
        updateDisplay();
        updateVisibility(); 
        renderList(flashcardList);
    } else {
        setItemPosition(flashcardList, draggingIndex, afterElement.getAttribute("data-index"))
        console.log(flashcardList)
        updateDisplay();
        updateVisibility();
        renderList(flashcardList);
    }
});

// Helper functions
function getClosestElement(container, y) {
    const draggableElements = [...container.querySelectorAll(".draggable-item:not(.dragging)")];

    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - (box.top + box.height / 2);
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: -Infinity }).element;
}

function setItemPosition(arr, fromIndex, nextItemIndex) {
    const [item] = arr.splice(fromIndex, 1);
    const adjustedIndex = fromIndex < nextItemIndex ? nextItemIndex - 1 : nextItemIndex;
    arr.splice(adjustedIndex, 0, item);
}

container.addEventListener("click", e => {
    if (e.target.classList.contains("list-delete-button")) {
        deleteFlashcardIndex(e.target.dataset.index);
    }
});