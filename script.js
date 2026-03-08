document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const form = document.getElementById('calorie-form');
    const unitToggle = document.getElementById('unit-toggle');
    const metricTexts = document.querySelectorAll('.toggle-text.metric');
    const imperialTexts = document.querySelectorAll('.toggle-text.imperial');

    // Inputs & Groups
    const heightMetricGroup = document.getElementById('height-metric-group');
    const heightImperialGroup = document.getElementById('height-imperial-group');
    const weightUnit = document.getElementById('weight-unit');

    // Custom Radio & Segments UI interactions
    const radioCards = document.querySelectorAll('.radio-card');
    const segmentLabels = document.querySelectorAll('.segment-label');

    radioCards.forEach(card => {
        card.addEventListener('click', () => {
            radioCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            card.querySelector('input').checked = true;
        });
    });

    segmentLabels.forEach(label => {
        label.addEventListener('click', () => {
            segmentLabels.forEach(l => l.classList.remove('selected'));
            label.classList.add('selected');
            label.querySelector('input').checked = true;
        });
    });

    // Unit Toggle Logic
    unitToggle.addEventListener('change', (e) => {
        const isImperial = e.target.checked;

        if (isImperial) {
            document.querySelector('.toggle-text.metric').classList.remove('active');
            document.querySelector('.toggle-text.imperial').classList.add('active');

            heightMetricGroup.classList.add('hidden');
            heightImperialGroup.classList.remove('hidden');

            weightUnit.textContent = 'lbs';

            // Convert current metric values to imperial for better UX
            const weightKg = parseFloat(document.getElementById('weight').value);
            if (!isNaN(weightKg)) {
                document.getElementById('weight').value = Math.round(weightKg * 2.20462);
            }
        } else {
            document.querySelector('.toggle-text.metric').classList.add('active');
            document.querySelector('.toggle-text.imperial').classList.remove('active');

            heightMetricGroup.classList.remove('hidden');
            heightImperialGroup.classList.add('hidden');

            weightUnit.textContent = 'kg';

            // Convert current imperial values back to metric
            const weightLbs = parseFloat(document.getElementById('weight').value);
            if (!isNaN(weightLbs)) {
                document.getElementById('weight').value = Math.round(weightLbs / 2.20462);
            }
        }
    });

    // Calculator Logic
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Gather Inputs
        const gender = document.querySelector('input[name="gender"]:checked').value;
        const age = parseInt(document.getElementById('age').value);
        let weight = parseFloat(document.getElementById('weight').value);
        let height = 0;

        const isImperial = unitToggle.checked;

        if (isImperial) {
            // Convert imperial to metric for calculation
            const ft = parseInt(document.getElementById('height-ft').value) || 0;
            const inches = parseInt(document.getElementById('height-in').value) || 0;
            height = (ft * 30.48) + (inches * 2.54); // cm
            weight = weight / 2.20462; // kg
        } else {
            height = parseFloat(document.getElementById('height').value);
        }

        const activityLevel = parseFloat(document.getElementById('activity').value);
        const goal = document.querySelector('input[name="goal"]:checked').value;

        // Validation
        if (isNaN(age) || isNaN(weight) || isNaN(height)) {
            alert('Please fill in all numerical fields correctly.');
            return;
        }

        // Calculate BMR (Mifflin-St Jeor Equation)
        let bmr = 0;
        if (gender === 'male') {
            bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
        } else {
            bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
        }

        // Calculate TDEE
        const tdee = bmr * activityLevel;

        // Calculate Target based on Goal
        let targetCalories = tdee;
        let goalText = "Maintenance";

        // Macro Percentages (Protein, Carbs, Fats)
        let macros = { p: 0, c: 0, f: 0 };

        if (goal === 'lose') {
            targetCalories = tdee - 500; // standard 500 deficit
            goalText = "Weight Loss Area";
            macros = { p: 35, c: 35, f: 30 }; // Higher protein on cut
        } else if (goal === 'gain') {
            targetCalories = tdee + 300; // lean bulk
            goalText = "Muscle Gain Target";
            macros = { p: 30, c: 45, f: 25 }; // Higher carbs on bulk
        } else {
            goalText = "Maintenance Target";
            macros = { p: 30, c: 40, f: 30 }; // Balanced
        }

        // Ensure minimum safe calories
        if (gender === 'male' && targetCalories < 1500) targetCalories = 1500;
        if (gender === 'female' && targetCalories < 1200) targetCalories = 1200;

        // Display Results
        displayResults(
            Math.round(targetCalories),
            Math.round(bmr),
            Math.round(tdee),
            goalText,
            macros,
            goal,
            activityLevel
        );
    });

    function displayResults(target, bmr, tdee, goalText, macrosObj, goal, activityLevel) {
        // Toggle view
        document.getElementById('empty-state').classList.add('hidden');
        document.getElementById('results-state').classList.remove('hidden');
        document.getElementById('extra-dashboard').classList.remove('hidden');

        // Animate numbers
        animateValue('target-calories', 0, target, 1000);
        animateValue('bmr-val', 0, bmr, 1000);
        animateValue('tdee-val', 0, tdee, 1000);

        document.getElementById('goal-badge').textContent = goalText;

        // Calculate Macro Grams
        // Protein: 4 kcal/g, Carbs: 4 kcal/g, Fat: 9 kcal/g
        const proteinCal = target * (macrosObj.p / 100);
        const carbsCal = target * (macrosObj.c / 100);
        const fatsCal = target * (macrosObj.f / 100);

        const proteinGrams = Math.round(proteinCal / 4);
        const carbsGrams = Math.round(carbsCal / 4);
        const fatsGrams = Math.round(fatsCal / 9);

        // Update Macro UI
        document.getElementById('protein-val').textContent = proteinGrams + 'g';
        document.getElementById('carbs-val').textContent = carbsGrams + 'g';
        document.getElementById('fats-val').textContent = fatsGrams + 'g';

        // Animate progress bars
        setTimeout(() => {
            document.querySelector('.protein-fill').style.width = macrosObj.p + '%';
            document.querySelector('.carbs-fill').style.width = macrosObj.c + '%';
            document.querySelector('.fats-fill').style.width = macrosObj.f + '%';

            document.querySelectorAll('.macro-pct')[0].textContent = macrosObj.p + '%';
            document.querySelectorAll('.macro-pct')[1].textContent = macrosObj.c + '%';
            document.querySelectorAll('.macro-pct')[2].textContent = macrosObj.f + '%';
        }, 100);

        generateWorkoutPlan(goal, activityLevel);

        // Scroll to results on mobile
        if (window.innerWidth <= 900) {
            document.getElementById('results-state').scrollIntoView({ behavior: 'smooth' });
        }
    }

    // Reset logic
    document.getElementById('reset-btn').addEventListener('click', () => {
        document.getElementById('empty-state').classList.remove('hidden');
        document.getElementById('results-state').classList.add('hidden');
        document.getElementById('extra-dashboard').classList.add('hidden');
        form.reset();

        // Reset selections
        radioCards.forEach((c, idx) => {
            idx === 0 ? c.classList.add('selected') : c.classList.remove('selected');
        });

        segmentLabels.forEach((l, idx) => {
            idx === 1 ? l.classList.add('selected') : l.classList.remove('selected'); // Maintain default
        });

        // Reset macros
        document.querySelector('.protein-fill').style.width = '0%';
        document.querySelector('.carbs-fill').style.width = '0%';
        document.querySelector('.fats-fill').style.width = '0%';
    });

    // Helper for number animation
    function animateValue(id, start, end, duration) {
        const obj = document.getElementById(id);
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    function generateWorkoutPlan(goal, activityLevel) {
        const grid = document.getElementById('workout-grid');
        const subtitle = document.getElementById('workout-subtitle');
        grid.innerHTML = '';

        let plan = [];
        let planTitle = '';

        if (goal === 'lose') {
            planTitle = "Fat Loss & Conditioning (3-4 Days/Week)";
            plan = [
                {
                    day: "Day 1: Full Body HIIT",
                    intensity: "high",
                    source: "ACE Fitness",
                    exercises: [
                        { name: "Burpees", reps: "4 sets x 45s work/15s rest", img: "images/pushup.png", vid: "dZgVxmf6jkA", muscles: ["Full Body", "Cardio"] },
                        { name: "Kettlebell Swings", reps: "4 sets x 15 reps", img: "images/deadlift.png", vid: "YSxHifyI6s8", muscles: ["Glutes", "Hamstrings", "Core"] },
                        { name: "Mountain Climbers", reps: "4 sets x 45s work", img: "images/plank.png", vid: "nmwgirgXLYM", muscles: ["Core", "Shoulders", "Cardio"] },
                        { name: "Jump Squats", reps: "4 sets x 15 reps", img: "images/squat.png", vid: "A-cFYGvaKpY", muscles: ["Quads", "Glutes", "Calves"] }
                    ]
                },
                {
                    day: "Day 2: Upper Body & Core",
                    intensity: "med",
                    source: "NSCA Guidelines",
                    exercises: [
                        { name: "Push-ups", reps: "3 sets x failure", img: "images/pushup.png", vid: "IODxDxX7oi4", muscles: ["Chest", "Triceps", "Shoulders"] },
                        { name: "Dumbbell Rows", reps: "3 sets x 12 reps", img: "images/deadlift.png", vid: "roCP6wCXPqo", muscles: ["Back", "Biceps", "Rear Delts"] },
                        { name: "Plank Hold", reps: "3 sets x 60s", img: "images/plank.png", vid: "ASdvN_XEl_c", muscles: ["Core", "Shoulders", "Glutes"] },
                        { name: "Russian Twists", reps: "3 sets x 20 reps", img: "images/plank.png", vid: "wkD8rjkodUI", muscles: ["Obliques", "Core"] }
                    ]
                },
                {
                    day: "Day 3: Lower Body Power",
                    intensity: "high",
                    source: "ACSM Certified",
                    exercises: [
                        { name: "Walking Lunges", reps: "3 sets x 20 reps", img: "images/lunges.png", vid: "L8fvypPH0EE", muscles: ["Quads", "Glutes", "Hamstrings"] },
                        { name: "Box Jumps", reps: "3 sets x 10 reps", img: "images/squat.png", vid: "NBY9-kTuHEk", muscles: ["Quads", "Calves", "Explosive Power"] },
                        { name: "Glute Bridges", reps: "3 sets x 15 reps", img: "images/squat.png", vid: "OUgsJ8-Vi0E", muscles: ["Glutes", "Hamstrings", "Lower Back"] },
                        { name: "Bicycle Crunches", reps: "3 sets x 30 reps", img: "images/plank.png", vid: "9FGilxCbdz8", muscles: ["Abs", "Obliques"] }
                    ]
                }
            ];
        } else if (goal === 'gain') {
            planTitle = "Hypertrophy Muscle Builder (4-5 Days/Week)";
            plan = [
                {
                    day: "Day 1: Upper Body Push",
                    intensity: "high",
                    source: "NSCA Guidelines",
                    exercises: [
                        { name: "Barbell Bench Press", reps: "4 sets x 8-10 reps", img: "images/benchpress.png", vid: "rT7DgCr-3pg", muscles: ["Chest", "Triceps", "Front Delts"] },
                        { name: "Incline Dumbbell Press", reps: "3 sets x 10-12 reps", img: "images/benchpress.png", vid: "8iPEnn-ltC8", muscles: ["Upper Chest", "Shoulders"] },
                        { name: "Overhead Press", reps: "3 sets x 8-10 reps", img: "images/squat.png", vid: "2yjwXTZQDDI", muscles: ["Shoulders", "Triceps", "Core"] },
                        { name: "Tricep Pushdowns", reps: "3 sets x 12-15 reps", img: "images/pushup.png", vid: "2-LAMcpzODU", muscles: ["Triceps"] }
                    ]
                },
                {
                    day: "Day 2: Lower Body & Core",
                    intensity: "high",
                    source: "ACSM Certified",
                    exercises: [
                        { name: "Barbell Squats", reps: "4 sets x 8-10 reps", img: "images/squat.png", vid: "bEv6CCg2BC8", muscles: ["Quads", "Glutes", "Hamstrings"] },
                        { name: "Romanian Deadlifts", reps: "3 sets x 10-12 reps", img: "images/deadlift.png", vid: "jEy_czb3RKA", muscles: ["Hamstrings", "Glutes", "Lower Back"] },
                        { name: "Leg Press", reps: "3 sets x 12-15 reps", img: "images/squat.png", vid: "IZxyjW7MPJQ", muscles: ["Quads", "Glutes"] },
                        { name: "Calf Raises", reps: "4 sets x 15-20 reps", img: "images/lunges.png", vid: "gwLzBJYoWlI", muscles: ["Calves"] }
                    ]
                },
                {
                    day: "Day 3: Upper Body Pull",
                    intensity: "high",
                    source: "ACE Fitness",
                    exercises: [
                        { name: "Pull-ups / Lat Pulldown", reps: "4 sets x 8-12 reps", img: "images/deadlift.png", vid: "eGo4IYlbE5g", muscles: ["Lats", "Biceps", "Rear Delts"] },
                        { name: "Barbell Rows", reps: "3 sets x 8-10 reps", img: "images/deadlift.png", vid: "FWJR5Ve8bnQ", muscles: ["Back", "Biceps", "Core"] },
                        { name: "Face Pulls", reps: "3 sets x 15 reps", img: "images/benchpress.png", vid: "rep-qVOkqgk", muscles: ["Rear Delts", "Traps", "Rotator Cuff"] },
                        { name: "Bicep Curls", reps: "3 sets x 12-15 reps", img: "images/deadlift.png", vid: "ykJmrZ5v0Oo", muscles: ["Biceps", "Forearms"] }
                    ]
                }
            ];
        } else {
            planTitle = "Balanced Fitness & Maintenance (3-4 Days/Week)";
            plan = [
                {
                    day: "Day 1: Full Body Strength",
                    intensity: "med",
                    source: "ACE Fitness",
                    exercises: [
                        { name: "Goblet Squats", reps: "3 sets x 12 reps", img: "images/squat.png", vid: "MeIiIdhvXT4", muscles: ["Quads", "Glutes", "Core"] },
                        { name: "Push-ups", reps: "3 sets x 10-15 reps", img: "images/pushup.png", vid: "IODxDxX7oi4", muscles: ["Chest", "Triceps", "Shoulders"] },
                        { name: "Dumbbell Rows", reps: "3 sets x 12 reps", img: "images/deadlift.png", vid: "roCP6wCXPqo", muscles: ["Back", "Biceps"] },
                        { name: "Plank", reps: "3 sets x 45s", img: "images/plank.png", vid: "ASdvN_XEl_c", muscles: ["Core", "Shoulders"] }
                    ]
                },
                {
                    day: "Day 2: Active Recovery / Cardio",
                    intensity: "low",
                    source: "ACSM Certified",
                    exercises: [
                        { name: "Brisk Walking / Jogging", reps: "30-45 mins", img: "images/lunges.png", vid: "njeZ29umqVE", muscles: ["Cardio", "Legs"] },
                        { name: "Dynamic Stretching", reps: "10 mins", img: "images/plank.png", vid: "nPHfEnZD1Wk", muscles: ["Flexibility", "Mobility"] },
                        { name: "Yoga Flow", reps: "15 mins", img: "images/plank.png", vid: "v7AYKMP6rOE", muscles: ["Full Body", "Balance"] }
                    ]
                },
                {
                    day: "Day 3: Full Body Conditioning",
                    intensity: "med",
                    source: "NSCA Guidelines",
                    exercises: [
                        { name: "Lateral Lunges", reps: "3 sets x 10 reps/leg", img: "images/lunges.png", vid: "gwWv7aPcD88", muscles: ["Adductors", "Quads", "Glutes"] },
                        { name: "Dumbbell Overhead Press", reps: "3 sets x 12 reps", img: "images/benchpress.png", vid: "qEwKCR5JCog", muscles: ["Shoulders", "Triceps"] },
                        { name: "Deadbugs", reps: "3 sets x 10 reps/side", img: "images/plank.png", vid: "jtsQ5SmjVeg", muscles: ["Core", "Stability"] },
                        { name: "Jump Rope", reps: "5 sets x 2 mins", img: "images/squat.png", vid: "FJmRQ5iTXKE", muscles: ["Calves", "Cardio", "Coordination"] }
                    ]
                }
            ];
        }

        subtitle.textContent = planTitle;

        plan.forEach(workout => {
            let intensityStr = workout.intensity === 'high' ? 'High Intensity' : workout.intensity === 'med' ? 'Medium Intensity' : 'Low Intensity';

            let listHTML = workout.exercises.map(ex => {
                const muscleTags = (ex.muscles || []).map(m => `<span class="muscle-tag">${m}</span>`).join('');
                return `
                <li class="exercise-item-with-img" onclick="showExerciseImg('${ex.img || ''}', '${ex.name}', '${ex.vid || ''}')">
                    <div class="exercise-thumb" style="background-image:url('${ex.img || ''}');">
                        ${ex.vid ? '<div class="thumb-play"><i data-lucide="play" style="width:12px;height:12px;"></i></div>' : ''}
                    </div>
                    <div class="exercise-info">
                        <span class="exercise-name">${ex.name}</span>
                        <span class="exercise-reps">${ex.reps}</span>
                        <div class="muscle-tags">${muscleTags}</div>
                    </div>
                    <i data-lucide="${ex.vid ? 'play-circle' : 'maximize-2'}" style="width:16px;height:16px;color:var(--accent);flex-shrink:0;"></i>
                </li>
            `}).join('');

            // Collect unique muscles for the workout
            const allMuscles = [...new Set(workout.exercises.flatMap(ex => ex.muscles || []))];

            const cardHTML = `
                <div class="workout-card">
                    <div class="workout-card-header">
                        <div class="workout-card-title">
                            <i data-lucide="dumbbell"></i>
                            ${workout.day}
                        </div>
                        <span class="workout-intensity ${workout.intensity}">${intensityStr}</span>
                    </div>
                    <ul class="workout-list">
                        ${listHTML}
                    </ul>
                    <div class="workout-credibility">
                        <div class="cred-badge">
                            <i data-lucide="shield-check" style="width:12px;height:12px;"></i>
                            ${workout.source || 'Certified Plan'}
                        </div>
                        <div class="cred-muscles">
                            <i data-lucide="activity" style="width:11px;height:11px;"></i>
                            ${allMuscles.length} muscle groups
                        </div>
                    </div>
                </div>
            `;
            grid.insertAdjacentHTML('beforeend', cardHTML);
        });

        // Re-initialize icons for newly added HTML
        if (window.lucide) {
            window.lucide.createIcons();
        }

        generateCalendar(plan);
    }

    // Generate Calendar Routine
    function generateCalendar(plan) {
        const calWrapper = document.getElementById('calendar-wrapper');
        calWrapper.innerHTML = '';

        const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

        // Distribute plan across 7 days dynamically
        let dayCount = 0;
        let planIndex = 0;

        daysOfWeek.forEach((day, index) => {
            let activityStr = "Rest & Recovery";
            let isActive = false;

            // Logic to spread out workouts. If we have 3 workouts, do Mon, Wed, Fri
            // If 4 workouts, do Mon, Tue, Thu, Fri
            let isWorkoutDay = false;
            if (plan.length === 3 && (index === 0 || index === 2 || index === 4)) isWorkoutDay = true;
            else if (plan.length === 4 && (index === 0 || index === 1 || index === 3 || index === 4)) isWorkoutDay = true;
            else if (plan.length === 5 && (index !== 3 && index !== 6)) isWorkoutDay = true;
            else if (plan.length > 5 || (plan.length === 3 && planIndex < 3 && isWorkoutDay)) isWorkoutDay = true;

            if (isWorkoutDay && planIndex < plan.length) {
                activityStr = plan[planIndex].day;
                isActive = true;
                planIndex++;
            }

            const dayHTML = `
                <div class="calendar-day ${isActive ? 'active' : 'rest'}">
                    <span class="cal-day-name">${day}</span>
                    <span class="cal-activity">${activityStr}</span>
                </div>
            `;
            calWrapper.insertAdjacentHTML('beforeend', dayHTML);
        });
    }
    // --- Chatbot Logic ---
    const chatbotContainer = document.getElementById('chatbot-container');
    const chatbotToggle = document.getElementById('chatbot-toggle');
    const chatbotToggleIcon = document.getElementById('chatbot-toggle-icon');
    const chatbotHeader = document.getElementById('chatbot-header');

    // Toggle Chat window
    function toggleChat() {
        chatbotContainer.classList.toggle('closed');
        if (chatbotContainer.classList.contains('closed')) {
            chatbotToggleIcon.setAttribute('data-lucide', 'chevron-up');
        } else {
            chatbotToggleIcon.setAttribute('data-lucide', 'chevron-down');
        }
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }

    chatbotToggle.addEventListener('click', toggleChat);
    chatbotHeader.addEventListener('click', toggleChat);

    const chatInput = document.getElementById('chat-input');
    const chatSendBtn = document.getElementById('chat-send');
    const chatMessages = document.getElementById('chat-messages');

    // Simulate simple AI context/rules
    const botContext = {
        name: "Aura Coach",
        greetings: ['hello', 'hi', 'hey'],
        protein: ["Protein is essential for muscle repair! A good goal is 1g per lb of bodyweight to build muscle.", "You can get great protein from chicken, lean beef, tofu, eggs, and beans."],
        carbs: ["Carbohydrates are your primary energy source! Prioritize complex carbs like oats, potatoes, and brown rice."],
        fats: ["Fats are needed for hormone regulation. Avocados, nuts, and olive oil are excellent choices."],
        workout: ["Consistency is key! Are you following the recommended workout plan we generated for you here?"],
        defaultResponse: "That's a great question. Let me know if you want to know about your targeted calorie limits, protein choices, or workout splits!"
    };

    function addMessageToChat(message, sender = 'user') {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}`;
        msgDiv.textContent = message;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight; // Auto-scroll to bottom
    }

    function generateBotResponse(userMsg) {
        const text = userMsg.toLowerCase();
        let reply = "";

        if (botContext.greetings.some(g => text.includes(g))) {
            reply = "Hi there! How can I help you reach your goals today?";
        } else if (text.includes("protein")) {
            reply = botContext.protein[Math.floor(Math.random() * botContext.protein.length)];
        } else if (text.includes("carb")) {
            reply = botContext.carbs[0];
        } else if (text.includes("fat") || text.includes("lipid")) {
            reply = botContext.fats[0];
        } else if (text.includes("workout") || text.includes("exercise")) {
            reply = botContext.workout[0];
        } else if (text.includes("calories") || text.includes("deficit") || text.includes("maintenance")) {
            const currentCals = document.getElementById('target-calories').textContent;
            if (currentCals !== "0") {
                reply = `Checking your stats... Your current target is ${currentCals} kcal. Sticking to this daily will help you hit your goal!`;
            } else {
                reply = "Please fill out the calculator first so I can analyze your exact daily calorie needs!";
            }
        } else {
            reply = botContext.defaultResponse;
        }

        // Simulate typing delay
        setTimeout(() => {
            addMessageToChat(reply, 'bot');
        }, 600);
    }

    function handleSend() {
        const msg = chatInput.value.trim();
        if (msg) {
            addMessageToChat(msg, 'user');
            chatInput.value = '';
            generateBotResponse(msg);
        }
    }

    chatSendBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // prevent header toggle if button is inside header (it's not but safe)
        handleSend();
    });

    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSend();
        }
    });

});
