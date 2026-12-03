


const defaultHabits = [
    { id: 1, name: "Drink water", emoji: "💧", completedDates: [] },
    { id: 2, name: "Reading Books", emoji: "📚", completedDates: [] },
    { id: 3, name: "Exercise", emoji: "🏃", completedDates: [] },
    { id: 4, name: "Meditation", emoji: "🧘", completedDates: [] },
    { id: 5, name: "Learn Coding", emoji: "🌱", completedDates: [] }
];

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

            habits = parsedHabits;

        }

    }

} catch (error) {

    console.log("Unable to load habits:", error);

}




const habitCard = document.getElementById("habitCard");

const myBtn = document.getElementById("myBtn");

const newHabitInput = document.getElementById("newHabit");

const doneCount = document.getElementById("doneCount");

const bestStreak = document.getElementById("bestStreak");

const weeklyRate = document.getElementById("weeklyRate");

const weeklyChart = document.getElementById("weeklyChart");

const filterButtons = document.querySelectorAll(".filter-btn");

const emojiButtons = document.querySelectorAll(".emoji-btn");

const quoteText = document.getElementById("quoteText");

const quoteAuthor = document.getElementById("quoteAuthor");




function getDateString(daysAgo) {

    const d = new Date();

    d.setDate(d.getDate() - daysAgo);

    return d.toLocaleDateString("en-CA");

}

const today = getDateString(0);


document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });




function saveHabits() {

    try {

        localStorage.setItem("habits", JSON.stringify(habits));

    } catch (error) {

        console.log("Unable to save habits:", error);

        alert("Unable to save your habits!");

    }

}




function calculateStreak(completedDates) {

    let streak = 0;

    let daysAgo = completedDates.includes(today) ? 0 : 1;

    while (completedDates.includes(getDateString(daysAgo))) {

        streak++;

        daysAgo++;

    }

    return streak;

}




function getLastSevenDays() {

    const dates = [];

    for (let i = 6; i >= 0; i--) {

        dates.push(getDateString(i));

    }

    return dates;

}




function calculateWeeklyProgress() {

    const dates = getLastSevenDays();

    const weeklyData = dates.map(function(date) {

        const completedCount = habits.filter(function(habit) {

            return habit.completedDates.includes(date);

        }).length;

        const percentage = habits.length === 0
            ? 0
            : Math.round((completedCount / habits.length) * 100);

        return {
            date: date,
            percentage: percentage
        };

    });

    return weeklyData;

}




function renderWeeklyChart() {

    weeklyChart.innerHTML = "";

    const weeklyData = calculateWeeklyProgress();

    weeklyData.forEach(function(day) {

        const dateObject = new Date(day.date + "T12:00:00");

        const dayName = dateObject.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const isToday = day.date === today;


       

        const chartDay = document.createElement("div");

        chartDay.className = "chart-day";


       

        const barContainer = document.createElement("div");

        barContainer.className = "bar-container";


       

        const bar = document.createElement("div");

        bar.className = `bar ${isToday ? "today-bar" : ""}`;

        bar.style.height = `${day.percentage}%`;

        bar.title = `${day.percentage}% completed`;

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

    });

}



function updateSummary() {


    

    const completedCount = habits.filter(function(habit) {

        return habit.completedDates.includes(today);

    }).length;

    doneCount.textContent = `${completedCount}/${habits.length}`;



    const streaks = habits.map(function(habit) {

        return calculateStreak(habit.completedDates);

    });

    const highestStreak = streaks.length > 0
        ? Math.max(...streaks)
        : 0;

    bestStreak.textContent = `${highestStreak} days`;


   

    const weeklyData = calculateWeeklyProgress();

    const totalPercentage = weeklyData.reduce(function(total, day) {

        return total + day.percentage;

    }, 0);

    const averagePercentage = habits.length === 0
        ? 0
        : Math.round(totalPercentage / 7);

    weeklyRate.textContent = `${averagePercentage}%`;

}




let selectedFilter = "all";


function getFilteredHabits() {

    if (selectedFilter === "done") {

        return habits.filter(function(habit) {

            return habit.completedDates.includes(today);

        });

    }

    else if (selectedFilter === "pending") {

        return habits.filter(function(habit) {

            return !habit.completedDates.includes(today);

        });

    }

    return habits;

}




function renderHabits() {

    habitCard.innerHTML = "";

    const filteredHabits = getFilteredHabits();


    

    if (filteredHabits.length === 0) {

        const message = habits.length === 0
            ? "🌱 No habits yet! Add your first habit."
            : "No habits found for this filter.";

        const emptyState = document.createElement("div");

        emptyState.className = "empty-state";

        const heading = document.createElement("h3");

        heading.textContent = message;

        emptyState.appendChild(heading);

        habitCard.appendChild(emptyState);

    }


    

    filteredHabits.forEach(function(ele) {

        const isCompleted = ele.completedDates.includes(today);

        const currentStreak = calculateStreak(ele.completedDates);


        const card = document.createElement("div");

        card.className = `card ${isCompleted ? "completed" : ""}`;


        

        const habitInfo = document.createElement("div");

        habitInfo.className = "ca";


        const emoji = document.createElement("span");

        emoji.textContent = ele.emoji;


        const name = document.createElement("h3");

        name.textContent = ele.name;


        habitInfo.append(emoji, name);


       

        const streakInfo = document.createElement("p");

        streakInfo.className = "habit-streak";

        streakInfo.textContent = `🔥 ${currentStreak} day streak`;


       

        const buttons = document.createElement("div");

        buttons.className = "myBtn";


        

        const completeBtn = document.createElement("button");

        completeBtn.setAttribute("data-complete-id", ele.id);

        completeBtn.className = isCompleted
            ? "undo-btn"
            : "complete-btn";

        completeBtn.textContent = isCompleted
            ? "Undo"
            : "Complete";


      

        const deleteBtn = document.createElement("button");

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


emojiButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        emojiButtons.forEach(function(item) {

            item.classList.remove("selected");

        });

        button.classList.add("selected");

        selectedEmoji = button.getAttribute("data-emoji");

    });

});



function addHabit() {

    const newHabit = newHabitInput.value.trim();




    if (newHabit === "") {

        alert("Enter new habit name");

        return;

    }


   
    const duplicate = habits.some(function(ele) {

        return ele.name.toLowerCase() === newHabit.toLowerCase();

    });

    if (duplicate) {

        alert("Habit already exists!");

        return;

    }


    

    const newObj = {

        id: Date.now(),

        name: newHabit,

        emoji: selectedEmoji,

        completedDates: []

    };


    habits.push(newObj);

    saveHabits();

    newHabitInput.value = "";

    renderHabits();

}


myBtn.addEventListener("click", addHabit);


newHabitInput.addEventListener("keydown", function(e) {

    if (e.key === "Enter") {

        addHabit();

    }

});



habitCard.addEventListener("click", function(e) {


   

    const completeBtn = e.target.closest("[data-complete-id]");

    if (completeBtn) {

        const id = Number(
            completeBtn.getAttribute("data-complete-id")
        );

        const selectedHabit = habits.find(function(habit) {

            return habit.id === id;

        });

        if (!selectedHabit) return;


        if (selectedHabit.completedDates.includes(today)) {

            selectedHabit.completedDates =
                selectedHabit.completedDates.filter(function(date) {

                    return date !== today;

                });

        }

        else {

            selectedHabit.completedDates.push(today);

        }


        saveHabits();

        renderHabits();

        return;

    }


    
    const deleteBtn = e.target.closest("[data-id]");

    if (deleteBtn) {

        const id = Number(
            deleteBtn.getAttribute("data-id")
        );

        const confirmDelete = confirm(
            "Are you sure you want to delete this habit?"
        );

        if (confirmDelete) {

            habits = habits.filter(function(habit) {

                return habit.id !== id;

            });

            saveHabits();

            renderHabits();

        }

    }

});




filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        selectedFilter = button.getAttribute("data-filter");


        filterButtons.forEach(function(item) {

            item.classList.remove("active");

        });

        button.classList.add("active");


        renderHabits();

    });

});



async function loadDailyQuote() {

    const fallbackQuotes = [

        {
            quote: "Success is the sum of small efforts repeated day in and day out.",
            author: "Robert Collier"
        },

        {
            quote: "Small steps every day lead to big results.",
            author: "Unknown"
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

            throw new Error("Failed to fetch quote");

        }

        const data = await response.json();

        quoteText.textContent = data.quote;

        quoteAuthor.textContent = "- " + data.author;

    }

    catch (error) {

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
