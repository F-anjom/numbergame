document.addEventListener('DOMContentLoaded', () => {
    // عناصر DOM
    const guessInput = document.getElementById('guess-input');
    const guessButton = document.getElementById('guess-button');
    const messageElement = document.getElementById('message');
    const attemptsElement = document.getElementById('attempts');
    const minRangeElement = document.getElementById('min-range');
    const maxRangeElement = document.getElementById('max-range');
    const restartButton = document.getElementById('restart-button');
    const confettiContainer = document.getElementById('confetti');

    // متغیرهای بازی
    let targetNumber;
    let attempts;
    let minRange = 1;
    let maxRange = 100;
    let gameOver = false;

    // تابع برای شروع بازی جدید
    function initGame() {
        targetNumber = Math.floor(Math.random() * 100) + 1;
        attempts = 0;
        minRange = 1;
        maxRange = 100;
        gameOver = false;
        
        // به‌روزرسانی نمایش
        messageElement.textContent = '';
        messageElement.className = '';
        attemptsElement.textContent = 'تعداد تلاش‌ها: 0';
        minRangeElement.textContent = minRange;
        maxRangeElement.textContent = maxRange;
        guessInput.value = '';
        guessInput.disabled = false;
        guessButton.disabled = false;
        restartButton.classList.add('hidden');
        
        // پاک کردن کنفتی
        confettiContainer.innerHTML = '';
        
        // تمرکز بر روی ورودی
        guessInput.focus();
    }

    // تابع برای بررسی حدس کاربر
    function checkGuess() {
        if (gameOver) return;
        
        const userGuess = parseInt(guessInput.value);
        
        // بررسی صحت ورودی
        if (isNaN(userGuess) || userGuess < minRange || userGuess > maxRange) {
            messageElement.textContent = `لطفاً عددی بین ${minRange} و ${maxRange} وارد کنید.`;
            messageElement.className = 'message-animation';
            return;
        }
        
        // افزایش تعداد تلاش‌ها
        attempts++;
        attemptsElement.textContent = `تعداد تلاش‌ها: ${attempts}`;
        
        // بررسی حدس کاربر
        if (userGuess === targetNumber) {
            // حدس درست
            messageElement.textContent = `🎉 آفرین! عدد ${targetNumber} درست بود. شما در ${attempts} تلاش برنده شدید!`;
            messageElement.className = 'message-animation';
            gameOver = true;
            guessInput.disabled = true;
            guessButton.disabled = true;
            restartButton.classList.remove('hidden');
            
            // نمایش کنفتی
            createConfetti();
        } else if (userGuess < targetNumber) {
            // حدس کمتر از عدد هدف
            messageElement.textContent = '📈 عدد بزرگتری را امتحان کنید!';
            messageElement.className = 'message-animation';
            minRange = Math.max(minRange, userGuess + 1);
            minRangeElement.textContent = minRange;
        } else {
            // حدس بیشتر از عدد هدف
            messageElement.textContent = '📉 عدد کوچکتری را امتحان کنید!';
            messageElement.className = 'message-animation';
            maxRange = Math.min(maxRange, userGuess - 1);
            maxRangeElement.textContent = maxRange;
        }
        
        // پاک کردن ورودی و تمرکز بر روی آن
        guessInput.value = '';
        guessInput.focus();
        
        // بررسی اگر محدوده به یک عدد کاهش یافته است
        if (minRange === maxRange && !gameOver) {
            messageElement.textContent = `عدد باقی‌مانده فقط ${minRange} است!`;
            messageElement.className = 'message-animation';
        }
    }

    // تابع برای ایجاد کنفتی
    function createConfetti() {
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7aa', '#ffd166', '#06d6a0', '#118ab2'];
        
        for (let i = 0; i < 100; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = `${Math.random() * 100}%`;
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.width = `${Math.random() * 10 + 5}px`;
            confetti.style.height = confetti.style.width;
            confetti.style.animationDelay = `${Math.random() * 3}s`;
            confetti.style.animationDuration = `${Math.random() * 3 + 2}s`;
            
            confettiContainer.appendChild(confetti);
            
            // حذف کنفتی پس از اتمام انیمیشن
            setTimeout(() => {
                confetti.remove();
            }, 5000);
        }
    }

    // رویدادها
    guessButton.addEventListener('click', checkGuess);
    restartButton.addEventListener('click', initGame);
    
    // رویداد فشردن کلید Enter در ورودی
    guessInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            checkGuess();
        }
    });

    // شروع بازی برای اولین بار
    initGame();
});