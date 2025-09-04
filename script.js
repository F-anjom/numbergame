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
    
    // عناصر اطلاعات کاربر
    const userInfoContainer = document.getElementById('user-info-container');
    const userNameElement = document.getElementById('user-name');
    const userUsernameElement = document.getElementById('user-username');
    const userAvatarElement = document.getElementById('user-avatar');

    // متغیرهای بازی
    let targetNumber;
    let attempts;
    let minRange = 1;
    let maxRange = 100;
    let gameOver = false;
    
    // تابع برای دریافت و نمایش اطلاعات کاربر از ایتا
    async function loadUserInfo() {
        try {
            // توکن ربات را از تنظیمات دریافت کنید
            const botToken = '5768337691:AAGDAe6rjxu1cUgxK4BizYi--Utc3J9v5AU';
            
            // دریافت initData از URL
            const urlParams = new URLSearchParams(window.location.search);
            const initData = urlParams.get('initData');
            
            if (initData) {
                // ایجاد نمونه از کلاس ItaAuth
                const itaAuth = new ItaAuth(botToken);
                
                // اعتبارسنجی داده‌ها
                const isValid = await itaAuth.validateInitData(initData);
                
                if (isValid) {
                    // استخراج اطلاعات کاربر
                    const userInfo = ItaAuth.getUserFromInitData(initData);
                    
                    if (userInfo) {
                        // نمایش نام کاربر
                        const fullName = `${userInfo.first_name || ''} ${userInfo.last_name || ''}`.trim();
                        userNameElement.textContent = fullName || 'کاربر مهمان';
                        
                        // نمایش نام کاربری یا شماره موبایل (در صورت وجود)
                        if (userInfo.username) {
                            userUsernameElement.textContent = `@${userInfo.username}`;
                        } else if (userInfo.phone_number) {
                            userUsernameElement.textContent = userInfo.phone_number;
                        } else {
                            userUsernameElement.textContent = `#${userInfo.id}`;
                        }
                        
                        // نمایش آواتار (در صورت وجود)
                        if (userInfo.photo_url) {
                            userAvatarElement.innerHTML = `<img src="${userInfo.photo_url}" alt="آواتار" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">`;
                        }
                        
                        // لاگ اطلاعات کامل کاربر برای دیباگ
                        console.log('اطلاعات کامل کاربر:', userInfo);
                        
                        // دریافت اطلاعات بیشتر کاربر (مانند شماره موبایل)
                        if (userInfo.id) {
                            fetchAdditionalUserInfo(userInfo.id);
                        }
                        
                        console.log('اطلاعات کاربر با موفقیت بارگذاری شد:', userInfo);
                    } else {
                        // نمایش اطلاعات پیش‌فرض در صورت عدم وجود اطلاعات کاربر
                        userNameElement.textContent = 'کاربر مهمان';
                        userUsernameElement.textContent = '@guest';
                        console.log('اطلاعات کاربر در initData یافت نشد');
                    }
                } else {
                    // نمایش اطلاعات پیش‌فرض در صورت عدم اعتبارسنجی
                    userNameElement.textContent = 'کاربر مهمان';
                    userUsernameElement.textContent = '@guest';
                    console.error('داده‌های دریافتی معتبر نیستند');
                }
            } else {
                // اگر در حالت تست هستیم، اطلاعات نمونه نمایش می‌دهیم
                if (urlParams.get('ita') === 'true' || urlParams.get('test') === 'true') {
                    userNameElement.textContent = 'کاربر تست';
                    userUsernameElement.textContent = '@testuser';
                    console.log('در حالت تست اجرا می‌شود');
                } else {
                    // نمایش اطلاعات پیش‌فرض در صورت عدم وجود initData
                    userNameElement.textContent = 'کاربر مهمان';
                    userUsernameElement.textContent = '@guest';
                    console.log('initData در URL یافت نشد');
                }
            }
        } catch (error) {
            console.error('خطا در بارگذاری اطلاعات کاربر:', error);
            // نمایش اطلاعات پیش‌فرض در صورت خطا
            userNameElement.textContent = 'کاربر مهمان';
            userUsernameElement.textContent = '@guest';
        }
    }
    
    // تابع برای دریافت اطلاعات بیشتر کاربر از ربات ایتا
    async function fetchAdditionalUserInfo(userId) {
        try {
            // در اینجا می‌توانید درخواست به API ربات ایتا ارسال کنید
            // تا اطلاعات بیشتری مانند شماره موبایل کاربر را دریافت کنید
            
            // نمونه درخواست (باید با سرور شما تنظیم شود)
            const response = await fetch(`https://your-api-server.com/user-info?user_id=${userId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                }
            });
            
            if (response.ok) {
                const additionalInfo = await response.json();
                console.log('اطلاعات اضافی کاربر:', additionalInfo);
                
                // به‌روزرسانی نمایش شماره موبایل در صورت وجود
                if (additionalInfo.phone_number) {
                    userUsernameElement.textContent = additionalInfo.phone_number;
                }
                
                return additionalInfo;
            } else {
                console.error('خطا در دریافت اطلاعات اضافی کاربر');
                return null;
            }
        } catch (error) {
            console.error('خطا در ارسال درخواست برای اطلاعات اضافی کاربر:', error);
            return null;
        }
    }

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

    // بارگذاری اطلاعات کاربر از ایتا
    loadUserInfo();
    
    // شروع بازی برای اولین بار
    initGame();
});