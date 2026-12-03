// عناصر اصلی سایت
const container = document.querySelector(".container");

// اطلاعات آزمون
let studentName = "";
let selectedSubject = "";
let currentQuestions = [];
let currentQuestion = 0;
let score = 0;
let totalQuestions = 0;

let timeLeft = 20 * 60;
let timerInterval;

// نام درس‌ها
const subjects = ["tech", "maintenance", "ai"];

// مخلوط کردن تصادفی آرایه
function shuffle(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

// جلوگیری از مشکل نمایش نام
function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// مرحله اول: انتخاب درس
function setupButtons() {

    const buttons = document.querySelectorAll(".subjects button");

    buttons.forEach((button, index) => {

        button.addEventListener("click", () => {

            selectedSubject = subjects[index];

            showStudentForm();

        });

    });
}

// مرحله دوم: دریافت نام
function showStudentForm() {

    container.innerHTML = `
        <h1>📝 مشخصات آزمون</h1>

        <p>نام خودت رو وارد کن</p>

        <input
            type="text"
            id="studentName"
            placeholder="نام و نام خانوادگی"
        >

        <button id="nameBtn">ادامه</button>
    `;

    document.getElementById("nameBtn").addEventListener("click", () => {

        studentName = document.getElementById("studentName").value.trim();

        if (!studentName) {
            alert("لطفاً نام خودت رو وارد کن!");
            return;
        }

        showQuestionCount();

    });

}

// مرحله سوم: انتخاب تعداد سؤال
function showQuestionCount() {

    container.innerHTML = `
        <h1>تعداد سؤال‌ها</h1>

        <p>چند سؤال می‌خوای جواب بدی؟</p>

        <input
            type="number"
            id="questionCount"
            min="1"
            max="20"
            value="20"
        >

        <p>حداقل ۱ و حداکثر ۲۰ سؤال</p>

        <button id="startBtn">شروع آزمون 🚀</button>
    `;

    document.getElementById("startBtn").addEventListener("click", () => {

        const count = Number(
            document.getElementById("questionCount").value
        );

        if (!Number.isInteger(count) || count < 1 || count > 20) {
            alert("تعداد سؤال باید بین ۱ تا ۲۰ باشد!");
            return;
        }

        startQuiz(count);

    });

}

// مرحله چهارم: شروع آزمون
function startQuiz(count) {

    const bank = questionBank[selectedSubject];

    totalQuestions = count;

    currentQuestions = shuffle(bank.questions)
        .slice(0, count)
        .map(q => {

            const options = q.options.map((text, index) => ({
                text,
                correct: index === q.answer
            }));

            return {
                ...q,
                shuffledOptions: shuffle(options)
            };

        });

    currentQuestion = 0;
    score = 0;
    timeLeft = 20 * 60;

    showQuestion();
    startTimer();

}

// نمایش سؤال
function showQuestion() {

    const q = currentQuestions[currentQuestion];

    container.innerHTML = `
        <h1>${questionBank[selectedSubject].title}</h1>

        <p>دانش‌آموز: ${escapeHTML(studentName)}</p>

        <p>سؤال ${currentQuestion + 1} از ${totalQuestions}</p>

        <h2 id="timer">۲۰:۰۰</h2>

        <h3>${q.question}</h3>

        <div class="answers">

            ${q.shuffledOptions.map((option, index) => `
                <button class="answer-btn" data-index="${index}">
                    ${option.text}
                </button>
            `).join("")}

        </div>

        <p id="feedback"></p>

        <button id="nextBtn" style="display:none">
            سؤال بعدی
        </button>
    `;

    document.querySelectorAll(".answer-btn").forEach(button => {

        button.addEventListener("click", () => {
            checkAnswer(button);
        });

    });

    document.getElementById("nextBtn").addEventListener("click", () => {

        currentQuestion++;

        if (currentQuestion < totalQuestions) {
            showQuestion();
        } else {
            finishQuiz();
        }

    });

    updateTimerDisplay();

}

// بررسی پاسخ
function checkAnswer(button) {

    const q = currentQuestions[currentQuestion];

    const buttons = document.querySelectorAll(".answer-btn");

    buttons.forEach(btn => btn.disabled = true);

    const index = Number(button.dataset.index);

    const selected = q.shuffledOptions[index];

    const feedback = document.getElementById("feedback");

    if (selected.correct) {

        score++;

        button.style.background = "#16a34a";

        feedback.innerText = "آفرین! پاسخ درست بود 🤩";

    } else {

        button.style.background = "#dc2626";

        feedback.innerText = "پاسخ درست نبود!";

        const correctIndex = q.shuffledOptions.findIndex(o => o.correct);

        buttons[correctIndex].style.background = "#16a34a";

    }

    feedback.innerHTML += `<br>${q.explanation}`;

    const nextBtn = document.getElementById("nextBtn");

    nextBtn.style.display = "block";

    nextBtn.innerText =
        currentQuestion === totalQuestions - 1
        ? "مشاهده نتیجه"
        : "سؤال بعدی";

}

// نمایش زمان
function updateTimerDisplay() {

    const timer = document.getElementById("timer");

    if (!timer) return;

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timer.innerText =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

}

// زمان‌سنج کل آزمون
function startTimer() {

    clearInterval(timerInterval);

    timerInterval = setInterval(() => {

        timeLeft--;

        updateTimerDisplay();

        if (timeLeft <= 0) {
            finishQuiz();
        }

    }, 1000);

}

// پایان آزمون
function finishQuiz() {

    clearInterval(timerInterval);

    const wrongAnswers = totalQuestions - score;

    const finalScore = (score / totalQuestions) * 20;

    const formattedScore = Number(finalScore.toFixed(2));

    container.innerHTML = `
        <h1>🏆 نتیجه آزمون</h1>

        <h2>${escapeHTML(studentName)}</h2>

        <h1>${formattedScore} از ۲۰</h1>

        <p>تعداد سؤال‌ها: ${totalQuestions}</p>

        <p>پاسخ‌های درست: ${score}</p>

        <p>پاسخ‌های نادرست یا بی‌پاسخ: ${wrongAnswers}</p>

        <button id="backBtn">
            بازگشت به صفحه اصلی
        </button>
    `;

    document.getElementById("backBtn").addEventListener("click", () => {

        location.reload();

    });

}

// اجرای سایت
setupButtons();