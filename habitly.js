


const defaultHabits = [
    {
        id: 1,
        name: "Drink Water",
        emoji: "💧",
        completedDates: []
    },
    {
        id: 2,
        name: "Reading Books",
        emoji: "📚",
        completedDates: []
    },
    {
        id: 3,
        name: "Exercise",
        emoji: "🏃",
        completedDates: []
    }
];




const habitCard = document.getElementById("habitCard");

const newHabit = document.getElementById("newHabit");

const myBtn = document.getElementById("myBtn");

const doneCount = document.getElementById("doneCount");

const bestStreak = document.getElementById("bestStreak");

const weeklyRate = document.getElementById("weeklyRate");

const weeklyChart = document.getElementById("weeklyChart");

const filterButtons = document.querySelectorAll(".filter-btn");

const emojiButtons = document.querySelectorAll(".emoji-btn");

const quoteText = document.getElementById("quoteText");

const quoteAuthor = document.getElementById("quoteAuthor");

const currentDate = document.getElementById("currentDate");

const themeToggle = document.getElementById("themeToggle");

const formMessage = document.getElementById("formMessage");




function getDateString(daysAgo = 0) {

    const date = new Date();

    date.setDate(date.getDate() - daysAgo);

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}

const today = getDateString();

currentDate.textContent = new Date().toLocaleDateString(
    "en-IN",
    {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }
);




let habits = defaultHabits.map(habit => ({
    ...habit,
    completedDates: [...habit.completedDates]
}));

try {

    const storedHabits = localStorage.getItem("habits");

    if (storedHabits !== null) {

        const parsedHabits = JSON.parse(storedHabits);

        if (
            Array.isArray(parsedHabits) &&
            parsedHabits.every(habit =>
                habit &&
                Number.isFinite(Number(habit.id)) &&
                typeof habit.name === "string" &&
                typeof habit.emoji === "string" &&
                Array.isArray(habit.completedDates) &&
                habit.completedDates.every(date => typeof date === "string")
            )
        ) {

            habits = parsedHabits.map(habit => ({
                ...habit,
                id: Number(habit.id),
                completedDates: [...habit.completedDates]
            }));

        }

    }

} catch (error) {

    console.log("LocalStorage loading error:", error);

}


function saveHabits() {

    try {

        localStorage.setItem("habits", JSON.stringify(habits));

    } catch (error) {

        console.log("Unable to save habits:", error);

        alert("Unable to save habits. Check browser storage.");

    }

}




function applyTheme(theme) {

    document.documentElement.dataset.theme = theme;

    if (theme === "dark") {

        themeToggle.textContent = "☀️";

        themeToggle.setAttribute(
            "aria-label",
            "Switch to light mode"
        );

    } else {

        themeToggle.textContent = "🌙";

        themeToggle.setAttribute(
            "aria-label",
            "Switch to dark mode"
        );

    }

}


function loadTheme() {

    let savedTheme = null;

    try {

        savedTheme = localStorage.getItem("habitly-theme");

    } catch (error) {

        console.log("Theme loading error:", error);

    }

    if (savedTheme === "dark" || savedTheme === "light") {

        applyTheme(savedTheme);

    } else {

        const systemDark = window.matchMedia(
            "(prefers-color-scheme: dark)"
        ).matches;

        applyTheme(systemDark ? "dark" : "light");

    }

}


themeToggle.addEventListener("click", function () {

    const currentTheme =
        document.documentElement.dataset.theme;

    const newTheme =
        currentTheme === "dark" ? "light" : "dark";

    applyTheme(newTheme);

    try {

        localStorage.setItem("habitly-theme", newTheme);

    } catch (error) {

        console.log("Theme saving error:", error);

    }

});

loadTheme();




function calculateStreak(completedDates) {

    let streak = 0;

    let daysAgo = completedDates.includes(today) ? 0 : 1;

    while (completedDates.includes(getDateString(daysAgo))) {

        streak++;

        daysAgo++;

    }

    return streak;

}




function calculateWeeklyProgress() {

    const weeklyData = [];

    for (let i = 6; i >= 0; i--) {

        const date = getDateString(i);

        const completedCount = habits.filter(habit =>

            habit.completedDates.includes(date)

        ).length;

        const percentage = habits.length === 0
            ? 0
            : Math.round((completedCount / habits.length) * 100);

        weeklyData.push({
            date: date,
            percentage: percentage
        });

    }

    return weeklyData;

}



function renderWeeklyChart() {

    weeklyChart.innerHTML = "";

    const weeklyData = calculateWeeklyProgress();

    weeklyData.forEach(function (day) {

        const date = new Date(day.date + "T12:00:00");

        const dayName = date.toLocaleDateString(
            "en-US",
            { weekday: "short" }
        );

        const isToday = day.date === today;

        const chartDay = document.createElement("div");

        chartDay.className = "chart-day";

        const barContainer = document.createElement("div");

        barContainer.className = "bar-container";

        const bar = document.createElement("div");

        bar.className = "bar";

        if (isToday) {

            bar.classList.add("today-bar");

        }

        bar.style.height = "0%";

        bar.title = `${day.percentage}% completed`;

        bar.setAttribute(
            "aria-label",
            `${dayName}: ${day.percentage}% completed`
        );

        barContainer.appendChild(bar);

        const percentage = document.createElement("p");

        percentage.className = "percentage";

        percentage.textContent = `${day.percentage}%`;

        const dayLabel = document.createElement("p");

        dayLabel.textContent = dayName;

        if (isToday) {

            dayLabel.classList.add("today-label");

        }

        chartDay.append(
            barContainer,
            percentage,
            dayLabel
        );

        weeklyChart.appendChild(chartDay);

      

        requestAnimationFrame(function () {

            bar.style.height = `${day.percentage}%`;

        });

    });

}




let previousBestStreak = null;

function updateSummary() {

    const completedCount = habits.filter(habit =>

        habit.completedDates.includes(today)

    ).length;

    doneCount.textContent =
        `${completedCount}/${habits.length}`;


    const streakValues = habits.map(habit =>

        calculateStreak(habit.completedDates)

    );

    const highestStreak = streakValues.length > 0
        ? Math.max(...streakValues)
        : 0;


    

    if (
        previousBestStreak !== null &&
        previousBestStreak !== highestStreak
    ) {

        bestStreak.classList.remove("streak-bump");

        void bestStreak.offsetWidth;

        bestStreak.classList.add("streak-bump");

    }

    previousBestStreak = highestStreak;

    bestStreak.textContent = `${highestStreak} days`;


    const weeklyData = calculateWeeklyProgress();

    const total = weeklyData.reduce(
        (sum, day) => sum + day.percentage,
        0
    );

    const average = habits.length === 0
        ? 0
        : Math.round(total / 7);

    weeklyRate.textContent = `${average}%`;

}




let selectedFilter = "all";

function getFilteredHabits() {

    if (selectedFilter === "done") {

        return habits.filter(habit =>

            habit.completedDates.includes(today)

        );

    }

    if (selectedFilter === "pending") {

        return habits.filter(habit =>

            !habit.completedDates.includes(today)

        );

    }

    return habits;

}




const previousStreaks = new Map();

function renderHabits() {

    habitCard.innerHTML = "";

    const filteredHabits = getFilteredHabits();

    if (filteredHabits.length === 0) {

        const emptyState = document.createElement("div");

        emptyState.className = "empty-state";

        const heading = document.createElement("h3");

        heading.textContent = habits.length === 0
            ? "🌱 No habits yet! Add your first habit."
            : "No habits found for this filter.";

        emptyState.appendChild(heading);

        habitCard.appendChild(emptyState);

    }


    filteredHabits.forEach(function (ele) {

        const isCompleted =
            ele.completedDates.includes(today);

        const currentStreak =
            calculateStreak(ele.completedDates);

        const previousStreak =
            previousStreaks.get(ele.id);


        const card = document.createElement("div");

        card.className = "card";

        if (isCompleted) {

            card.classList.add("completed");

        }


        const habitInfo = document.createElement("div");

        habitInfo.className = "ca";

        const emoji = document.createElement("span");

        emoji.textContent = ele.emoji;

        const name = document.createElement("h3");

        name.textContent = ele.name;

        habitInfo.append(emoji, name);


        const streakInfo = document.createElement("p");

        streakInfo.className = "habit-streak";

        streakInfo.textContent =
            `🔥 ${currentStreak} day streak`;


        

        if (
            previousStreak !== undefined &&
            previousStreak !== currentStreak
        ) {

            streakInfo.classList.add("streak-bump");

        }

        previousStreaks.set(ele.id, currentStreak);


        const buttons = document.createElement("div");

        buttons.className = "myBtn";


        const completeBtn = document.createElement("button");

        completeBtn.type = "button";

        completeBtn.setAttribute(
            "data-complete-id",
            ele.id
        );

        completeBtn.className = isCompleted
            ? "undo-btn"
            : "complete-btn";

        completeBtn.textContent = isCompleted
            ? "Undo"
            : "Complete";


        const deleteBtn = document.createElement("button");

        deleteBtn.type = "button";

        deleteBtn.setAttribute("data-id", ele.id);

        deleteBtn.textContent = "Delete";


        buttons.append(completeBtn, deleteBtn);

        card.append(
            habitInfo,
            streakInfo,
            buttons
        );

        habitCard.appendChild(card);

    });


    updateSummary();

    renderWeeklyChart();

}




let selectedEmoji = "🌱";

emojiButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        emojiButtons.forEach(function (btn) {

            btn.classList.remove("selected");

            btn.setAttribute("aria-pressed", "false");

        });

        button.classList.add("selected");

        button.setAttribute("aria-pressed", "true");

        selectedEmoji = button.getAttribute("data-emoji");

    });

});




function showMessage(message, isError = false) {

    formMessage.textContent = message;

    formMessage.classList.toggle("error", isError);

}


function addHabit() {

    const habitName = newHabit.value.trim();

    if (habitName === "") {

        showMessage("Please enter habit name.", true);

        newHabit.focus();

        return;

    }


    const duplicate = habits.some(habit =>

        habit.name.toLowerCase() === habitName.toLowerCase()

    );

    if (duplicate) {

        showMessage("Habit already exists!", true);

        newHabit.focus();

        return;

    }


    const newHabitObj = {

        id: Date.now(),

        name: habitName,

        emoji: selectedEmoji,

        completedDates: []

    };


    habits.push(newHabitObj);

    saveHabits();

    newHabit.value = "";

    showMessage("Habit added successfully!");

    selectedFilter = "all";

    filterButtons.forEach(function (button) {

        const active =
            button.dataset.filter === "all";

        button.classList.toggle("active", active);

        button.setAttribute("aria-pressed", String(active));

    });

    renderHabits();

    newHabit.focus();

}


myBtn.addEventListener("click", addHabit);

newHabit.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {

        addHabit();

    }

});




habitCard.addEventListener("click", function (event) {

    const completeBtn =
        event.target.closest("[data-complete-id]");


    if (completeBtn) {

        const id = Number(
            completeBtn.getAttribute("data-complete-id")
        );

        const selectedHabit = habits.find(habit =>

            habit.id === id

        );

        if (!selectedHabit) return;


        const isFinishing =
            !selectedHabit.completedDates.includes(today);


        if (isFinishing) {

            selectedHabit.completedDates.push(today);

        } else {

            selectedHabit.completedDates =
                selectedHabit.completedDates.filter(date =>

                    date !== today

                );

        }


        saveHabits();

        renderHabits();


       

        if (isFinishing) {

            const updatedButton = habitCard.querySelector(
                `[data-complete-id="${id}"]`
            );

            if (updatedButton) {

                updatedButton.classList.add("pop");

            }

        }

        return;

    }


    const deleteBtn = event.target.closest("[data-id]");

    if (deleteBtn) {

        const id = Number(
            deleteBtn.getAttribute("data-id")
        );

        const confirmDelete = confirm(
            "Are you sure you want to delete this habit?"
        );

        if (confirmDelete) {

            habits = habits.filter(habit =>

                habit.id !== id

            );

            previousStreaks.delete(id);

            saveHabits();

            renderHabits();

        }

    }

});




filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        selectedFilter = button.dataset.filter;

        filterButtons.forEach(function (btn) {

            const active = btn === button;

            btn.classList.toggle("active", active);

            btn.setAttribute("aria-pressed", String(active));

        });

        renderHabits();

    });

});




async function loadDailyQuote() {

    const fallbackQuotes = [

        {
            quote: "Small steps every day lead to big results.",
            author: "Unknown"
        },

        {
            quote: "Success is the sum of small efforts repeated day in and day out.",
            author: "Robert Collier"
        },

        {
            quote: "Great things are done by a series of small things brought together.",
            author: "Vincent van Gogh"
        }

    ];


    try {

        quoteText.textContent = "Loading...";

        const response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {

            throw new Error("Quote API failed");

        }

        const data = await response.json();

        quoteText.textContent = data.quote;

        quoteAuthor.textContent = "- " + data.author;

    } catch (error) {

        console.log("Quote API error:", error);

        const randomQuote = fallbackQuotes[
            Math.floor(Math.random() * fallbackQuotes.length)
        ];

        quoteText.textContent = randomQuote.quote;

        quoteAuthor.textContent = "- " + randomQuote.author;

    }

}




renderHabits();

loadDailyQuote();
