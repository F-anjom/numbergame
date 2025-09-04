// تنظیمات خاص برای برنامک ایتا
document.addEventListener('DOMContentLoaded', () => {
    // تشخیص اینکه بازی در برنامک ایتا اجرا می‌شود
    const isIta = /Ita/i.test(navigator.userAgent) || window.location.search.includes('ita=true');
    
    if (isIta) {
        // بهینه‌سازی برای نمایش در ایتا
        optimizeForIta();
    }
    
    function optimizeForIta() {
        // تنظیم ابعاد مناسب برای برنامک ایتا
        const gameContainer = document.querySelector('.game-container');
        if (gameContainer) {
            // ابعاد استاندارد برای برنامک ایتا
            gameContainer.style.width = '95%';
            gameContainer.style.maxWidth = '350px';
            gameContainer.style.margin = '10px auto';
        }
        
        // پیاده‌سازی API ایتا
        initItaAPI();
        
        // ارسال پیام به ایتا هنگام برنده شدن
        const originalCheckGuess = window.checkGuess;
        if (originalCheckGuess) {
            window.checkGuess = function(...args) {
                const result = originalCheckGuess.apply(this, args);
                
                // اگر بازی برنده شده باشد
                const messageElement = document.getElementById('message');
                if (messageElement && messageElement.textContent.includes('آفرین')) {
                    // ارسال پیام به ایتا (در صورت وجود API مربوطه)
                    if (window.Eitaa && window.Eitaa.WebApp) {
                        showVictoryPopup();
                    }
                }
                
                return result;
            };
        }
        
        // افزودن دکمه اشتراک‌گذاری برای ایتا
        const addShareButton = () => {
            const gameContainer = document.querySelector('.game-container');
            if (gameContainer && !document.getElementById('ita-share-button')) {
                const shareButton = document.createElement('button');
                shareButton.id = 'ita-share-button';
                shareButton.textContent = 'اشتراک‌گذاری در ایتا';
                shareButton.className = 'hidden';
                shareButton.style.cssText =
                    "padding: 10px 20px;" +
                    "border: none;" +
                    "border-radius: 10px;" +
                    "background-color: #25D366;" +
                    "color: white;" +
                    "font-size: 1rem;" +
                    "cursor: pointer;" +
                    "transition: all 0.3s ease;" +
                    "font-weight: bold;" +
                    "margin-top: 15px;";
                
                shareButton.addEventListener('click', shareGame);
                gameContainer.appendChild(shareButton);
                
                // نمایش دکمه اشتراک‌گذاری پس از برنده شدن
                const observer = new MutationObserver((mutations) => {
                    mutations.forEach((mutation) => {
                        if (mutation.type === 'childList' || mutation.type === 'subtree') {
                            const messageElement = document.getElementById('message');
                            const restartButton = document.getElementById('restart-button');
                            if (messageElement && messageElement.textContent.includes('آفرین') && 
                                restartButton && !restartButton.classList.contains('hidden')) {
                                shareButton.classList.remove('hidden');
                            } else {
                                shareButton.classList.add('hidden');
                            }
                        }
                    });
                });
                
                observer.observe(document.body, {
                    childList: true,
                    subtree: true
                });
            }
        };
        
        // تابع اشتراک‌گذاری بازی
        function shareGame() {
            const attemptsElement = document.getElementById('attempts');
            const attempts = attemptsElement ? attemptsElement.textContent : '0';
            
            const shareText = `من در بازی حدس عدد در ${attempts} تلاش برنده شدم! شما هم امتحان کنید.`;
            
            // اگر API اشتراک‌گذاری ایتا موجود باشد
            if (window.Eitaa && window.Eitaa.WebApp.share) {
                window.Eitaa.WebApp.share(shareText);
            } else {
                // استفاده از Web Share API به عنوان گزینه جایگزین
                if (navigator.share) {
                    navigator.share({
                        title: 'بازی حدس عدد',
                        text: shareText,
                        url: window.location.href
                    }).catch(err => console.log('خطا در اشتراک‌گذاری:', err));
                } else {
                    // کپی کردن متن در کلیپ‌بورد
                    navigator.clipboard.writeText(shareText).then(() => {
                        const messageElement = document.getElementById('message');
                        if (messageElement) {
                            const originalText = messageElement.textContent;
                            messageElement.textContent = 'متن در کلیپ‌بورد کپی شد!';
                            setTimeout(() => {
                                messageElement.textContent = originalText;
                            }, 2000);
                        }
                    }).catch(err => console.log('خطا در کپی کردن:', err));
                }
            }
        }
        
        // افزودن دکمه اشتراک‌گذاری
        addShareButton();
        
        // بهینه‌سازی برای لمس در ایتا
        const buttons = document.querySelectorAll('button');
        buttons.forEach(button => {
            button.style.minHeight = '44px'; // حداقل اندازه برای لمس راحت
            button.style.minWidth = '44px';
        });
        
        // بهود تجربه کاربری در ایتا
        const guessInput = document.getElementById('guess-input');
        if (guessInput) {
            guessInput.style.fontSize = '18px'; // اندازه فونت بزرگتر برای خوانایی بهتر
            guessInput.style.padding = '12px';
        }
    }
    
    // پیاده‌سازی API ایتا
    function initItaAPI() {
        // ایجاد شیء Eitaa در صورت عدم وجود
        if (!window.Eitaa) {
            window.Eitaa = {};
        }
        
        if (!window.Eitaa.WebApp) {
            window.Eitaa.WebApp = {};
        }
        
        // متغیرهای جهانی
        window.Eitaa.WebApp.isExpanded = false;
        
        // پیاده‌سازی متدهای اصلی
        window.Eitaa.WebApp.expand = function() {
            console.log('برنامک تا حداکثر ارتفاع گسترش یافت');
            window.Eitaa.WebApp.isExpanded = true;
            
            // به‌روزرسانی ابعاد بازی
            const gameContainer = document.querySelector('.game-container');
            if (gameContainer) {
                gameContainer.style.height = '100vh';
                gameContainer.style.maxHeight = 'none';
            }
        };
        
        window.Eitaa.WebApp.close = function() {
            console.log('برنامک بسته شد');
            // در محیط واقعی، این متد برنامک را می‌بندد
            if (window.confirm('آیا از خروج از بازی مطمئن هستید؟')) {
                window.close();
            }
        };
        
        // پیاده‌سازی ThemeParams
        window.Eitaa.WebApp.themeParams = {
            bg_color: '#ffffff',
            text_color: '#000000',
            hint_color: '#999999',
            link_color: '#2481cc',
            button_color: '#2481cc',
            button_text_color: '#ffffff',
            secondary_bg_color: '#f0f0f0',
            header_bg_color: '#ffffff',
            accent_text_color: '#2481cc',
            section_bg_color: '#f0f0f0',
            section_header_text_color: '#000000',
            section_separator_color: '#e0e0e0',
            subtitle_text_color: '#666666',
            destructive_text_color: '#cc2424'
        };
        
        // اعمال تم به صفحه
        applyTheme();
        
        // پیاده‌سازی توابع Popup
        window.Eitaa.WebApp.showPopup = function(params) {
            const title = params.title || 'اطلاعیه';
            const message = params.message || '';
            const buttons = params.buttons || [{type: 'close'}];
            
            // ایجاد پنجره بازشو
            const popup = document.createElement('div');
            popup.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height:: rgba(0, 0, 0, 0.5);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 1000;
                direction: rtl;
            `;
            
            const popupContent = document.createElement('div');
            popupContent.style.cssText = `
                background-color: ${window.Eitaa.WebApp.themeParams.bg_color};
                color: ${window.Eitaa.WebApp.themeParams.text_color};
                padding: 20px;
                border-radius: 10px;
                max-width: 80%;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            `;
            
            const popupTitle = document.createElement('h3');
            popupTitle.textContent = title;
            popupTitle.style.marginBottom = '10px';
            
            const popupMessage = document.createElement('p');
            popupMessage.textContent = message;
            popupMessage.style.marginBottom = '20px';
            
            const buttonContainer = document.createElement('div');
            buttonContainer.style.display = 'flex';
            buttonContainer.style.justifyContent = 'flex-end';
            buttonContainer.style.gap = '10px';
            
            // ایجاد دکمه‌ها
            buttons.forEach(button => {
                const btn = document.createElement('button');
                btn.textContent = button.text || getDefaultButtonText(button.type);
                btn.style.cssText = `
                    padding: 8px 16px;
                    border: none;
                    border-radius: 5px;
                    background-color: ${getButtonColor(button.type)};
                    color: ${window.Eitaa.WebApp.themeParams.button_text_color};
                    cursor: pointer;
                `;
                
                btn.addEventListener('click', () => {
                    if (button.callback) {
                        button.callback(button.id || '');
                    }
                    document.body.removeChild(popup);
                    
                    // فراخوانی رویداد popupClosed
                    if (window.Eitaa.WebApp.onEvent) {
                        window.Eitaa.WebApp.onEvent('popupClosed', { button_id: button.id || '' });
                    }
                });
                
                buttonContainer.appendChild(btn);
            });
            
            popupContent.appendChild(popupTitle);
            popupContent.appendChild(popupMessage);
            popupContent.appendChild(buttonContainer);
            popup.appendChild(popupContent);
            
            document.body.appendChild(popup);
        };
        
        // پیاده‌سازی BackButton
        window.Eitaa.WebApp.BackButton = {
            isVisible: false,
            
            onClick: function(callback) {
                window.Eitaa.WebApp.onEvent('backButtonClicked', callback);
            },
            
            offClick: function(callback) {
                window.Eitaa.WebApp.offEvent('backButtonClicked', callback);
            },
            
            show: function() {
                this.isVisible = true;
                console.log('دکمه بازگشت نمایش داده شد');
                // در محیط واقعی، این متد دکمه بازگشت را نمایش می‌دهد
            },
            
            hide: function() {
                this.isVisible = false;
                console.log('دکمه بازگشت پنهان شد');
                // در محیط واقعی، این متد دکمه بازگشت را پنهان می‌کند
            }
        };
        
        // پیاده‌سازی MainButton
        window.Eitaa.WebApp.MainButton = {
            text: 'CONTINUE',
            color: window.Eitaa.WebApp.themeParams.button_color,
            textColor: window.Eitaa.WebApp.themeParams.button_text_color,
            isVisible: false,
            isActive: true,
            isProgressVisible: false,
            
            setText: function(text) {
                this.text = text;
                console.log('متن دکمه اصلی تغییر یافت به:', text);
            },
            
            onClick: function(callback) {
                window.Eitaa.WebApp.onEvent('mainButtonClicked', callback);
            },
            
            offClick: function(callback) {
                window.Eitaa.WebApp.offEvent('mainButtonClicked', callback);
            },
            
            show: function() {
                this.isVisible = true;
                console.log('دکمه اصلی نمایش داده شد');
                // در محیط واقعی، این متد دکمه اصلی را نمایش می‌دهد
            },
            
            hide: function() {
                this.isVisible = false;
                console.log('دکمه اصلی پنهان شد');
                // در محیط واقعی، این متد دکمه اصلی را پنهان می‌کند
            },
            
            enable: function() {
                this.log('دکمه اصلی فعال شد');
            },
            
            disable: function() {
                this.isActive = false;
                console.log('دکمه اصلی غیرفعال شد');
            },
            
            showProgress: function(leaveActive = false) {
                this.isProgressVisible = true;
                if (!leaveActive) {
                    this.isActive = false;
                }
                console.log('نمایش پیشرفت در دکمه اصلی');
            },
            
            hideProgress: function() {
                this.isProgressVisible = false;
                console.log('پنهان کردن پیشرفت در دکمه اصلی');
            },
            
            setParams: function(params) {
                if (params.text) this.setText(params.text);
                if (params.color) this.color = params.color;
                if (params.text_color) this.textColor = params.text_color;
                console.log('پارامترهای دکمه اصلی به‌روزرسانی شد');
            }
        };
        
        // پیاده‌سازی اسکن QR کد
        window.Eitaa.WebApp.showScanQrPopup = function(params) {
            const text = params.text || 'لطفاً QR کد را اسکن کنید';
            
            // در محیط واقعی، این متد پنجره اسکن QR را نمایش می‌دهد
            console.log('نمایش پنجره اسکن QR کد:', text);
            
            // شبیه‌سازی پنجره اسکن QR
            window.Eitaa.WebApp.showPopup({
                title: 'اسکن QR',
                message: text,
                buttons: [
                    {type: 'cancel', text: 'لغو'}
                ]
            });
        };
        
        // پیاده‌سازی مدیریت رویدادها
        const eventHandlers = {};
        
        window.Eitaa.WebApp.onEvent = function(eventType, callback) {
            if (!eventHandlers[eventType]) {
                eventHandlers[eventType] = [];
            }
            eventHandlers[eventType].push(callback);
        };
        
        window.Eitaa.WebApp.offEvent = function(eventType, callback) {
            if (eventHandlers[eventType]) {
                const index = eventHandlers[eventType].indexOf(callback);
                if (index > -1) {
                    eventHandlers[eventType].splice(index, 1);
                }
            }
        };
        
        // تابع برای نمایش پنجره پیروزی
        function showVictoryPopup() {
            const attemptsElement = document.getElementById('attempts');
            const attempts = attemptsElement ? attemptsElement.textContent : '0';
            
            window.Eitaa.WebApp.showPopup({
                title: 'تبریک!',
                message: `شما در ${attempts} تلاش برنده شدید!`,
                buttons: [
                    {type: 'ok', text: 'بازی جدید', id: 'new_game'},
                    {type: 'default', text: 'اشتراک‌گذاری', id: 'share'}
                ]
            });
            
            // مدیریت رویدادهای پنجره
            window.Eitaa.WebApp.onEvent('popupClosed', (data) => {
                if (data.button_id === 'new_game') {
                    document.getElementById('restart-button').click();
                } else if (data.button_id === 'share') {
                    shareGame();
                }
            });
        }
        
        // توابع کمکی
        function getDefaultButtonText(type) {
            switch (type) {
                case 'ok': return 'تایید';
                case 'close': return 'بستن';
                case 'cancel': return 'لغو';
                case 'destructive': return 'حذف';
                default: return 'تایید';
            }
        }
        
        function getButtonColor(type) {
            switch (type) {
                case 'destructive': return window.Eitaa.WebApp.themeParams.destructive_text_color;
                default: return window.Eitaa.WebApp.themeParams.button_color;
            }
        }
        
        // اعمال تم به صفحه
        function applyTheme() {
            const theme = window.Eitaa.WebApp.themeParams;
            
            // ایجاد متغیرهای CSS برای تم
            const style = document.createElement('style');
            style.textContent = `
                :root {
                    --tg-theme-bg-color: ${theme.bg_color};
                    --tg-theme-text-color: ${theme.text_color};
                    --tg-theme-hint-color: ${theme.hint_color};
                    --tg-theme-link-color: ${theme.link_color};
                    --tg-theme-button-color: ${theme.button_color};
                    --tg-theme-button-text-color: ${theme.button_text_color};
                    --tg-theme-secondary-bg-color: ${theme.secondary_bg_color};
                    --tg-theme-header-bg-color: ${theme.header_bg_color};
                    --tg-theme-accent-text-color: ${theme.accent_text_color};
                    --tg-theme-section-bg-color: ${theme.section_bg_color};
                    --tg-theme-section-header-text-color: ${theme.section_header_text_color};
                    --tg-theme-section-separator-color: ${theme.section_separator_color};
                    --tg-theme-subtitle-text-color: ${theme.subtitle_text_color};
                    --tg-theme-destructive-text-color: ${theme.destructive_text_color};
                }
            `;
            document.head.appendChild(style);
            
            // اعمال تم به عناصر صفحه
            document.body.style.backgroundColor = `var(--tg-theme-bg-color)`;
            document.body.style.color = `var(--tg-theme-text-color)`;
            
            const gameContainer = document.querySelector('.game-container');
            if (gameContainer) {
                gameContainer.style.backgroundColor = `var(--tg-theme-secondary-bg-color)`;
                gameContainer.style.color = `var(--tg-theme-text-color)`;
            }
            
            const buttons = document.querySelectorAll('button');
            buttons.forEach(button => {
                if (!button.id.includes('ita-share-button')) {
                    button.style.backgroundColor = `var(--tg-theme-button-color)`;
                    button.style.color = `var(--tg-theme-button-text-color)`;
                }
            });
        }
    }
});