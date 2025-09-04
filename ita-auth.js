/**
 * ماژول اعتبارسنجی داده‌های اولیه برنامک ایتا با استفاده از HMAC-SHA256
 * بر اساس مستندات فنی ایتا برای احراز هویت با hash
 */

class ItaAuth {
    /**
     * سازنده کلاس ItaAuth
     * @param {string} botToken - توکن ربات ایتا
     */
    constructor(botToken) {
        this.botToken = botToken;
        this.WEB_APP_DATA = 'WebAppData';
    }

    /**
     * تبدیل رشته به ArrayBuffer
     * @param {string} str - رشته ورودی
     * @returns {ArrayBuffer} - نتیجه به صورت ArrayBuffer
     */
    static strToArrayBuffer(str) {
        const encoder = new TextEncoder();
        return encoder.encode(str);
    }

    /**
     * تبدیل ArrayBuffer به رشته هگزادسیمال
     * @param {ArrayBuffer} buffer - بافر ورودی
     * @returns {string} - رشته هگزادسیمال
     */
    static arrayBufferToHex(buffer) {
        return Array.from(new Uint8Array(buffer))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    }

    /**
     * ایجاد HMAC-SHA256
     * @param {string} key - کلید برای HMAC
     * @param {string} message - پیام برای HMAC
     * @returns {Promise<string>} - نتیجه HMAC به صورت رشته هگزادسیمال
     */
    static async createHmacSha256(key, message) {
        const keyBuffer = ItaAuth.strToArrayBuffer(key);
        const messageBuffer = ItaAuth.strToArrayBuffer(message);
        
        const cryptoKey = await crypto.subtle.importKey(
            'raw',
            keyBuffer,
            { name: 'HMAC', hash: 'SHA-256' },
            false,
            ['sign']
        );
        
        const signature = await crypto.subtle.sign('HMAC', cryptoKey, messageBuffer);
        return ItaAuth.arrayBufferToHex(signature);
    }

    /**
     * تجزیه داده‌های اولیه از رشته کوئری
     * @param {string} initData - رشته داده‌های اولیه
     * @returns {Object} - شیء حاوی پارامترهای تجزیه شده
     */
    static parseInitData(initData) {
        const params = new URLSearchParams(initData);
        const result = {};
        
        for (const [key, value] of params.entries()) {
            if (key === 'user') {
                try {
                    result[key] = JSON.parse(decodeURIComponent(value));
                } catch (e) {
                    result[key] = decodeURIComponent(value);
                }
            } else {
                result[key] = value;
            }
        }
        
        return result;
    }

    /**
     * اعی داده‌های اولیه برنامک ایتا
     * @param {string} initData - رشته داده‌های اولیه
     * @returns {Promise<boolean>} - نتیجه اعتبارسنجی
     */
    async validateInitData(initData) {
        try {
            // مرحله 1: تجزیه داده‌های اولیه و استخراج hash
            const params = new URLSearchParams(initData);
            const hash = params.get('hash');
            
            if (!hash) {
                console.error('Hash not found in init data');
                return false;
            }
            
            // مرحله 1: ایجاد آرایه از رشته‌های {کلید}={مقدار}
            const pairs = [];
            for (const [key, value] of params.entries()) {
                if (key !== 'hash') {
                    pairs.push(`${key}=${value}`);
                }
            }
            
            // مرحله 2: مرتب‌سازی آرایه بر اساس حروف الفبا
            pairs.sort();
            
            // مرحله 3: ایجاد HMAC-SHA256 با کلید WebAppData روی توکن ربات
            const secretKey = await ItaAuth.createHmacSha256(
                this.WEB_APP_DATA,
                this.botToken
            );
            
            // مرحله 4: ایجاد HMAC-SHA256 با استفاده از کلید مرحله 3 روی جفت‌های متصل شده
            const joinedPairs = pairs.join('\n');
            const calculatedHash = await ItaAuth.createHmacSha256(
                secretKey,
                joinedPairs
            );
            
            // مرحله 5: مقایسه hash محاسبه شده با hash دریافتی
            const isValid = calculatedHash === hash;
            
            console.log('Validation result:', isValid);
            console.log('Received hash:', hash);
            console.log('Calculated hash:', calculatedHash);
            console.log('Joined pairs:', joinedPairs);
            
            return isValid;
        } catch (error) {
            console.error('Error validating init data:', error);
            return false;
        }
    }

    /**
     * اعتبارسنجی داده‌های اولیه با بررسی تاریخ انقضا
     * @param {string} initData - رشته داده‌های اولیه
     * @param {number} maxAge - حداکثر عمر مجاز داده‌ها بر حسب ثانیه (پیش‌فرض: 86400 = 24 ساعت)
     * @returns {Promise<boolean>} - نتیجه اعتبارسنجی
     */
    async validateInitDataWithExpiry(initData, maxAge = 86400) {
        try {
            // ابتدا اعتبارسنجی اصلی را انجام می‌دهیم
            const isValid = await this.validateInitData(initData);
            if (!isValid) {
                return false;
            }
            
            // بررسی تاریخ انقضا
            const params = new URLSearchParams(initData);
            const authDate = parseInt(params.get('auth_date'));
            
            if (!authDate) {
                console.error('Auth date not found in init data');
                return false;
            }
            
            const currentTime = Math.floor(Date.now() / 1000);
            const age = currentTime - authDate;
            
            if (age > maxAge) {
                console.error('Init data expired');
                return false;
            }
            
            console.log('Init data age:', age, 'seconds');
            return true;
        } catch (error) {
            console.error('Error validating init data with expiry:', error);
            return false;
        }
    }

    /**
     * دریافت اطلاعات کاربر از داده‌های اولیه
     * @param {string} initData - رشته داده‌های اولیه
     * @returns {Object|null} - اطلاعات کاربر یا null در صورت عدم وجود
     */
    static getUserFromInitData(initData) {
        try {
            const params = new URLSearchParams(initData);
            const userParam = params.get('user');
            
            if (!userParam) {
                return null;
            }
            
            return JSON.parse(decodeURIComponent(userParam));
        } catch (error) {
            console.error('Error parsing user from init data:', error);
            return null;
        }
    }

    /**
     * دریافت اطلاعات چت از داده‌های اولیه
     * @param {string} initData - رشته داده‌های اولیه
     * @returns {Object} - اطلاعات چت
     */
    static getChatInfoFromInitData(initData) {
        try {
            const params = new URLSearchParams(initData);
            return {
                chat_instance: params.get('chat_instance'),
                chat_type: params.get('chat_type')
            };
        } catch (error) {
            console.error('Error parsing chat info from init data:', error);
            return {};
        }
    }
}

// مثال استفاده از ماژول
async function exampleUsage() {
    // توکن ربات نمونه
    const botToken = '5768337691:AAGDAe6rjxu1cUgxK4BizYi--Utc3J9v5AU';
    
    // داده‌های اولیه نمونه
    const initData = 'auth_date=1709144340&device_id=5d41402abc4b2a76b9719d911017c592&chat_instance=-3788475317572404878&chat_type=private&user=%7B%22id%22%3A279058397%2C%22first_name%22%3A%22%D9%85%D9%87%D8%AF%DB%8C%22%2C%22last_name%22%3A%22%D9%87%D8%A7%D8%B4%D9%85%DB%8C%22%2C%22language_code%22%3A%22fa%22%2C%22allows_write_to_pm%22%3Atrue%7D&hash=c3bb1efcada7b75eec382110554ab07e57622e982a72cac38ba3e64f51d40bb9';
    
    // ایجاد نمونه از کلاس
    const itaAuth = new ItaAuth(botToken);
    
    // اعتبارسنجی داده‌های اولیه
    const isValid = await itaAuth.validateInitData(initData);
    console.log('Is valid:', isValid);
    
    // اعتبارسنجی با بررسی تاریخ انقضا
    const isValidWithExpiry = await itaAuth.validateInitDataWithExpiry(initData);
    console.log('Is valid with expiry check:', isValidWithExpiry);
    
    // دریافت اطلاعات کاربر
    const userInfo = ItaAuth.getUserFromInitData(initData);
    console.log('User info:', userInfo);
    
    // دریافت اطلاعات چت
    const chatInfo = ItaAuth.getChatInfoFromInitData(initData);
    console.log('Chat info:', chatInfo);
    
    // تجزیه کامل
    const parsedData = ItaAuth.parseInitData(initData);
    console.log('Parsed init data:', parsedData);
}

// در صورت اجرای مستقیم فایل، مثال را اجرا کن
if (typeof window === 'undefined') {
    exampleUsage().catch(console.error);
}

// برای استفاده در مرورگر
if (typeof window !== 'undefined') {
    window.ItaAuth = ItaAuth;
}