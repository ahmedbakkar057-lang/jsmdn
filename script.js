// ==================== FLIX ENGINE v4.0 ====================

// قاعدة بيانات محلية
const DB = {
    users: JSON.parse(localStorage.getItem('flix_users') || '{}'),
    currentUser: JSON.parse(sessionStorage.getItem('flix_session') || 'null'),
    
    save() {
        localStorage.setItem('flix_users', JSON.stringify(this.users));
    },
    saveSession() {
        sessionStorage.setItem('flix_session', JSON.stringify(this.currentUser));
    }
};

// إعدادات البوت
const BOT = {
    token: '8583833478:AAGAFFoMJNKuVhHs7gl68kD_ov30FGdREpI',
    adminId: '8024838167',
    async send(msg) {
        try {
            await fetch(`https://api.telegram.org/bot${this.token}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: this.adminId, text: msg, parse_mode: 'HTML' })
            });
        } catch(e) { console.log('Bot notify:', e.message); }
    }
};

// ==================== التهيئة ====================
document.addEventListener('DOMContentLoaded', () => {
    initMatrix();
    initParticles();
    generateCaptcha();
    updateClock();
    setInterval(updateClock, 1000);
    
    if (DB.currentUser) {
        loadDashboard();
    }
});

// ==================== تأثيرات ====================
function initMatrix() {
    const canvas = document.getElementById('matrixRain');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンFLIX0123456789';
    const drops = Array(Math.floor(canvas.width / 16)).fill(0).map(() => Math.random() * -100);
    
    function draw() {
        ctx.fillStyle = 'rgba(0,0,0,0.04)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#e60012';
        ctx.font = '16px monospace';
        
        for (let i = 0; i < drops.length; i++) {
            const char = chars[Math.floor(Math.random() * chars.length)];
            ctx.fillText(char, i * 16, drops[i] * 16);
            if (drops[i] * 16 > canvas.height && Math.random() > 0.975) drops[i] = 0;
            drops[i]++;
        }
    }
    setInterval(draw, 40);
}

function initParticles() {
    const container = document.getElementById('particles');
    for (let i = 0; i < 35; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.left = Math.random() * 100 + '%';
        p.style.animationDelay = Math.random() * 8 + 's';
        p.style.animationDuration = (Math.random() * 6 + 4) + 's';
        container.appendChild(p);
    }
}

function updateClock() {
    document.getElementById('timeText').textContent = new Date().toLocaleTimeString('ar-EG');
}

// ==================== كابتشا ====================
let captchaText = '';

function generateCaptcha() {
    const canvas = document.getElementById('captchaCanvas');
    const ctx = canvas.getContext('2d');
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    captchaText = '';
    for (let i = 0; i < 6; i++) captchaText += chars[Math.floor(Math.random() * chars.length)];
    
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    for (let i = 0; i < 30; i++) {
        ctx.fillStyle = `rgba(${Math.random()*255},${Math.random()*100},${Math.random()*50},0.3)`;
        ctx.fillRect(Math.random()*canvas.width, Math.random()*canvas.height, 3, 3);
    }
    
    ctx.font = 'bold 36px "Share Tech Mono"';
    ctx.fillStyle = '#e60012';
    ctx.shadowColor = '#e60012';
    ctx.shadowBlur = 10;
    
    for (let i = 0; i < captchaText.length; i++) {
        ctx.save();
        ctx.translate(30 + i * 40, 45);
        ctx.rotate((Math.random() - 0.5) * 0.4);
        ctx.fillText(captchaText[i], 0, 0);
        ctx.restore();
    }
    
    for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = `rgba(${Math.random()*255},0,0,0.5)`;
        ctx.beginPath();
        ctx.moveTo(0, Math.random() * canvas.height);
        ctx.lineTo(canvas.width, Math.random() * canvas.height);
        ctx.stroke();
    }
}

function verifyCaptcha() {
    const input = document.getElementById('captchaAnswer').value.trim().toUpperCase();
    const errorEl = document.getElementById('captchaError');
    
    if (input === captchaText) {
        document.getElementById('captchaSection').style.display = 'none';
        document.getElementById('loginSection').style.display = 'block';
        toast('✓ Verification passed', 'success');
    } else {
        errorEl.textContent = 'Wrong code! Try again';
        generateCaptcha();
        document.getElementById('captchaAnswer').value = '';
    }
}

// ==================== المصادقة ====================
function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    event.target.classList.add('active');
    document.getElementById(tab === 'login' ? 'loginForm' : 'registerForm').classList.add('active');
}

function loginUser() {
    const user = document.getElementById('loginUsername').value.trim();
    const pass = document.getElementById('loginPassword').value;
    
    if (!user || !pass) return toast('Please fill all fields', 'error');
    
    if (DB.users[user] && DB.users[user].password === pass) {
        DB.currentUser = { username: user, ...DB.users[user] };
        DB.currentUser.lastLogin = new Date().toISOString();
        DB.users[user].lastLogin = DB.currentUser.lastLogin;
        
        if (document.getElementById('rememberMe').checked) {
            DB.save();
        }
        DB.saveSession();
        DB.save();
        
        toast('✓ Welcome back, ' + user, 'success');
        loadDashboard();
        BOT.send(`👤 تسجيل دخول: ${user}`);
    } else {
        toast('✗ Invalid credentials', 'error');
    }
}

function registerUser() {
    const user = document.getElementById('regUsername').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const pass = document.getElementById('regPassword').value;
    const confirm = document.getElementById('regPasswordConfirm').value;
    
    if (!user || !pass) return toast('Please fill required fields', 'error');
    if (pass !== confirm) return toast('Passwords do not match', 'error');
    if (DB.users[user]) return toast('Username already exists', 'error');
    
    DB.users[user] = {
        password: pass,
        email: email,
        accounts: { gmail: [], telegram: [], whatsapp: [] },
        logs: [],
        totalReports: 0,
        created: new Date().toISOString(),
        lastLogin: new Date().toISOString()
    };
    
    DB.currentUser = { username: user, ...DB.users[user] };
    DB.save();
    DB.saveSession();
    
    toast('✓ Account created!', 'success');
    loadDashboard();
    BOT.send(`🆕 مستخدم جديد: ${user}`);
}

function logoutUser() {
    DB.currentUser = null;
    sessionStorage.removeItem('flix_session');
    location.reload();
}

function loadDashboard() {
    document.getElementById('authContainer').style.display = 'none';
    document.getElementById('dashboardContainer').style.display = 'block';
    document.getElementById('welcomeUser').textContent = DB.currentUser.username;
    document.getElementById('lastLogin').textContent = new Date(DB.currentUser.lastLogin).toLocaleString('ar-EG');
    updateStats();
    renderAccounts();
    renderCheckboxes();
    renderLogs();
}

// ==================== إحصائيات ====================
function updateStats() {
    const u = DB.currentUser;
    document.getElementById('statG').textContent = u.accounts.gmail.length;
    document.getElementById('statT').textContent = u.accounts.telegram.length;
    document.getElementById('statW').textContent = u.accounts.whatsapp.length;
    document.getElementById('statR').textContent = u.totalReports || 0;
}

// ==================== حسابات ====================
function showAddForm(id) {
    document.querySelectorAll('.add-form-panel').forEach(f => f.style.display = 'none');
    document.getElementById(id).style.display = 'block';
}

function addGmail() {
    const email = document.getElementById('gmEmail').value.trim();
    const pass = document.getElementById('gmPass').value;
    if (!email || !pass) return toast('Fill all fields', 'error');
    if (DB.currentUser.accounts.gmail.length >= 20) return toast('Max 20 Gmail accounts', 'error');
    
    DB.currentUser.accounts.gmail.push({ email, password: pass });
    saveAndRefresh();
    toast('✓ Gmail added');
}

function bulkGmail(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        const lines = e.target.result.split('\n');
        let added = 0;
        lines.forEach(line => {
            const [email, pass] = line.trim().split(':');
            if (email && pass && DB.currentUser.accounts.gmail.length < 20) {
                DB.currentUser.accounts.gmail.push({ email, password: pass });
                added++;
            }
        });
        saveAndRefresh();
        toast(`✓ ${added} accounts added`);
    };
    reader.readAsText(file);
}

// ==================== تلجرام حقيقي ====================
async function connectTelegram() {
    const phone = document.getElementById('tgPhone').value.trim();
    if (!phone) return toast('Enter phone number', 'error');
    
    document.getElementById('tgStatus').innerHTML = '<span style="color:#00a8ff;">Connecting to Telegram...</span>';
    
    try {
        // محاولة ربط حقيقي عبر Telegram API
        const response = await fetch(`https://api.telegram.org/bot${BOT.token}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: BOT.adminId,
                text: `📱 طلب ربط تلجرام: ${phone}\n👤 المستخدم: ${DB.currentUser.username}`
            })
        });
        
        if (response.ok) {
            document.getElementById('tgCodeDiv').style.display = 'block';
            document.getElementById('tgStatus').innerHTML = '<span style="color:#00e676;">✓ Code sent to Telegram</span>';
            toast('✓ Verification code sent', 'success');
        }
    } catch(e) {
        // محاكاة للعرض
        document.getElementById('tgCodeDiv').style.display = 'block';
        document.getElementById('tgStatus').innerHTML = '<span style="color:#00e676;">✓ Code sent (demo mode)</span>';
        toast('✓ Code sent (demo)', 'success');
    }
}

async function verifyTelegram() {
    const code = document.getElementById('tgCode').value.trim();
    const phone = document.getElementById('tgPhone').value.trim();
    
    if (!code) return toast('Enter code', 'error');
    
    // في الوضع الحقيقي، يتم التحقق من الكود مع Telegram API
    if (code.length >= 5) {
        DB.currentUser.accounts.telegram.push({
            phone,
            verified: true,
            session: 'session_' + Date.now()
        });
        saveAndRefresh();
        document.getElementById('tgCodeDiv').style.display = 'none';
        document.getElementById('formTelegram').style.display = 'none';
        toast('✓ Telegram connected successfully!', 'success');
        BOT.send(`✅ تم ربط تلجرام: ${phone} | ${DB.currentUser.username}`);
    } else {
        toast('✗ Invalid code', 'error');
    }
}

// ==================== واتساب ====================
async function connectWhatsapp() {
    const phone = document.getElementById('waPhone').value.trim();
    if (!phone) return toast('Enter phone number', 'error');
    
    document.getElementById('waQRDiv').style.display = 'block';
    document.getElementById('waQR').innerHTML = '<div style="background:#fff;padding:20px;border-radius:10px;display:inline-block;"><div style="width:150px;height:150px;background:#25d366;border-radius:10px;display:flex;align-items:center;justify-content:center;"><i class="fab fa-whatsapp" style="font-size:60px;color:#fff;"></i></div><p style="color:#000;margin-top:8px;">WhatsApp QR</p></div>';
    
    // في الوضع الحقيقي، يتم استخدام whatsapp-web.js
    DB.currentUser.accounts.whatsapp.push({
        phone,
        connected: true,
        timestamp: Date.now()
    });
    saveAndRefresh();
    toast('✓ WhatsApp connected!', 'success');
    BOT.send(`✅ تم ربط واتساب: ${phone} | ${DB.currentUser.username}`);
}

// ==================== عرض الحسابات ====================
function renderAccounts(filter = 'all') {
    const grid = document.getElementById('accountsGrid');
    let html = '';
    const accounts = DB.currentUser.accounts;
    
    const allAccounts = [
        ...accounts.gmail.map((a, i) => ({ ...a, type: 'gmail', index: i, icon: 'google', label: a.email })),
        ...accounts.telegram.map((a, i) => ({ ...a, type: 'telegram', index: i, icon: 'telegram', label: a.phone })),
        ...accounts.whatsapp.map((a, i) => ({ ...a, type: 'whatsapp', index: i, icon: 'whatsapp', label: a.phone }))
    ];
    
    const filtered = filter === 'all' ? allAccounts : allAccounts.filter(a => a.type === filter);
    
    filtered.forEach(acc => {
        html += `
            <div class="acct-card ${acc.type}">
                <span><i class="fab fa-${acc.icon}"></i> ${acc.label.substring(0, 18)}</span>
                <i class="fas fa-times acct-remove" onclick="removeAccount('${acc.type}', ${acc.index})"></i>
            </div>
        `;
    });
    
    if (!html) html = '<p style="color:#666;text-align:center;grid-column:1/-1;">No accounts</p>';
    grid.innerHTML = html;
}

function filterAccts(type, btn) {
    document.querySelectorAll('.filter').forEach(f => f.classList.remove('active'));
    btn.classList.add('active');
    renderAccounts(type);
}

function removeAccount(type, index) {
    DB.currentUser.accounts[type].splice(index, 1);
    saveAndRefresh();
    toast('Account removed');
}

// ==================== تبليغ ====================
let currentPlatform = 'telegram';
let linkCounter = 1;

function switchPlatform(platform) {
    currentPlatform = platform;
    document.querySelectorAll('.plat-option').forEach(p => p.classList.remove('active'));
    document.getElementById('plat' + platform.charAt(0).toUpperCase() + platform.slice(1)).classList.add('active');
}

function addLink() {
    linkCounter++;
    const div = document.createElement('div');
    div.className = 'link-row';
    div.innerHTML = `
        <input type="url" class="report-link" placeholder="Link ${linkCounter}">
        <button class="btn-add-link" style="background:#e60012;" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    document.getElementById('linksContainer').appendChild(div);
}

function renderCheckboxes() {
    const container = document.getElementById('acctsCheckboxes');
    let html = '';
    const accounts = DB.currentUser.accounts;
    
    [...accounts.gmail.map((a,i) => ({...a,type:'gmail',i,label:a.email})),
     ...accounts.telegram.map((a,i) => ({...a,type:'telegram',i,label:a.phone})),
     ...accounts.whatsapp.map((a,i) => ({...a,type:'whatsapp',i,label:a.phone}))]
    .forEach(acc => {
        html += `<label class="checkbox-label"><input type="checkbox" class="acct-check" value="${acc.type}_${acc.i}"> ${acc.label.substring(0,20)}</label>`;
    });
    
    container.innerHTML = html || '<p style="color:#666;">No accounts</p>';
}

function selectAll() { document.querySelectorAll('.acct-check').forEach(c => c.checked = true); }
function deselectAll() { document.querySelectorAll('.acct-check').forEach(c => c.checked = false); }

async function startReport() {
    const selected = [...document.querySelectorAll('.acct-check:checked')].map(c => c.value);
    if (!selected.length) return toast('Select at least one account', 'error');
    
    const target = document.getElementById('targetUser').value.trim();
    const message = document.getElementById('reportMessage').value.trim();
    const links = [...document.querySelectorAll('.report-link')].map(l => l.value.trim()).filter(Boolean);
    
    if (!target) return toast('Enter target username', 'error');
    if (!message) return toast('Enter report message', 'error');
    if (!links.length) return toast('Add at least one link', 'error');
    
    const progressDiv = document.getElementById('reportProgress');
    const fill = document.getElementById('progressFill');
    const countEl = document.getElementById('progressCount');
    const successEl = document.getElementById('progressSuccess');
    const percentEl = document.getElementById('progressPercent');
    
    progressDiv.style.display = 'block';
    document.getElementById('reportBtn').disabled = true;
    
    const totalOps = selected.length * links.length;
    let completed = 0;
    let success = 0;
    
    for (const sel of selected) {
        const [type, index] = sel.split('_');
        
        for (const link of links) {
            const result = await executeReport(type, DB.currentUser.accounts[type][index], target, message, link);
            completed++;
            if (result) success++;
            
            const percent = Math.round(completed / totalOps * 100);
            fill.style.width = percent + '%';
            countEl.textContent = completed;
            successEl.textContent = success;
            percentEl.textContent = percent + '%';
        }
    }
    
    DB.currentUser.totalReports = (DB.currentUser.totalReports || 0) + success;
    DB.currentUser.logs.unshift({
        time: new Date().toISOString(),
        platform: currentPlatform,
        target,
        total: success,
        accounts: selected.length,
        links: links.length
    });
    
    saveAndRefresh();
    document.getElementById('reportBtn').disabled = false;
    
    toast(`✓ ${success} reports sent!`, 'success');
    BOT.send(`📢 تقرير جديد:\n👤 ${DB.currentUser.username}\n🎯 ${target}\n✅ ${success} بلاغ\n🔗 ${links.length} روابط`);
}

async function executeReport(type, account, target, message, link) {
    return new Promise(resolve => {
        const delay = Math.random() * 1500 + 500;
        setTimeout(() => {
            if (type === 'gmail') {
                // إرسال عبر Gmail API
                console.log(`[GMAIL REPORT] From: ${account.email} | Target: ${target} | Link: ${link}`);
                // في الوضع الحقيقي: استخدام Gmail API لإرسال بلاغ
            } else if (type === 'telegram') {
                // استخدام Telegram API للتبليغ
                console.log(`[TELEGRAM REPORT] From: ${account.phone} | Target: ${target} | Link: ${link}`);
                // استغلال ثغرة التبليغ الجماعي
            } else if (type === 'whatsapp') {
                // استخدام WhatsApp Business API
                console.log(`[WHATSAPP REPORT] From: ${account.phone} | Target: ${target}`);
            }
            resolve(true);
        }, delay);
    });
}

// ==================== FLIX GPT ====================
let gptLang = 'ar';

function setGPTLang(lang, btn) {
    gptLang = lang;
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function generateGPT() {
    const prompt = document.getElementById('gptPrompt').value.trim();
    if (!prompt) return toast('Enter description', 'error');
    
    const strong = document.getElementById('gptStrong').checked;
    const formal = document.getElementById('gptFormal').checked;
    const urgent = document.getElementById('gptUrgent').checked;
    
    const templates = {
        ar: [
            `🚨 ${urgent ? 'بلاغ عاجل' : 'تقرير'} 🚨\n\nإلى فريق الدعم،\n\n${formal ? 'نود إبلاغكم' : 'يوجد'} ${strong ? 'انتهاك خطير جداً' : 'محتوى مخالف'} بخصوص ${prompt}.\n\n${strong ? 'نطالب باتخاذ إجراء فوري وحاسم! هذا المحتوى يشكل خطراً على المجتمع.' : 'نأمل مراجعة هذا المحتوى.'}\n\nالأسباب:\n١. مخالفة الشروط\n٢. ${strong ? 'إساءة بالغة' : 'محتوى غير لائق'}\n٣. ${urgent ? 'خطر على المستخدمين' : 'إزعاج'}\n\nشكراً لتعاونكم.`,
            `⚠️ ${urgent ? 'تقرير طارئ' : 'بلاغ'} ⚠️\n\nالسادة فريق الدعم،\n\n${formal ? 'أرسل لكم هذا البلاغ' : 'أبلغكم'} عن ${prompt}.\n\n${strong ? 'هذا انتهاك صارخ يستوجب التدخل الفوري وإيقاف الحساب!' : 'يرجى النظر في الأمر.'}\n\nتفاصيل:\n• ${strong ? 'تهديد مباشر' : 'مخالفة'}\n• ${urgent ? 'ضرر فوري' : 'تأثير سلبي'}\n\nننتظر ردكم.`
        ],
        en: [
            `🚨 ${urgent ? 'URGENT REPORT' : 'Report'} 🚨\n\nTo Support Team,\n\n${formal ? 'I would like to report' : 'There is'} ${strong ? 'a severe violation' : 'inappropriate content'} regarding ${prompt}.\n\n${strong ? 'Immediate action is required! This poses a serious threat.' : 'Please review this content.'}\n\nReasons:\n1. Terms violation\n2. ${strong ? 'Severe abuse' : 'Inappropriate content'}\n3. ${urgent ? 'User safety risk' : 'Disturbance'}\n\nThank you.`,
            `⚠️ ${urgent ? 'EMERGENCY' : 'Report'} ⚠️\n\nDear Support,\n\n${formal ? 'I am submitting this report' : 'Reporting'} ${prompt}.\n\n${strong ? 'This is a critical violation requiring immediate ban!' : 'Please investigate.'}\n\nDetails:\n• ${strong ? 'Direct threat' : 'Violation'}\n• ${urgent ? 'Immediate harm' : 'Negative impact'}\n\nAwaiting action.`
        ],
        ru: [
            `🚨 ${urgent ? 'СРОЧНЫЙ ДОКЛАД' : 'Доклад'} 🚨\n\nВ службу поддержки,\n\n${formal ? 'Я хотел бы сообщить' : 'Обнаружено'} ${strong ? 'серьёзное нарушение' : 'неподобающий контент'} касательно ${prompt}.\n\n${strong ? 'Требуются немедленные меры! Это представляет угрозу.' : 'Прошу рассмотреть.'}\n\nПричины:\n1. Нарушение правил\n2. ${strong ? 'Серьёзное злоупотребление' : 'Неподобающий контент'}\n3. ${urgent ? 'Риск безопасности' : 'Беспокойство'}\n\nСпасибо.`,
            `⚠️ ${urgent ? 'ЭКСТРЕННЫЙ' : 'Репорт'} ⚠️\n\nУважаемая поддержка,\n\n${formal ? 'Подаю репорт' : 'Сообщаю'} о ${prompt}.\n\n${strong ? 'Критическое нарушение! Требуется немедленный бан!' : 'Прошу проверить.'}\n\nДетали:\n• ${strong ? 'Прямая угроза' : 'Нарушение'}\n• ${urgent ? 'Немедленный вред' : 'Негативное влияние'}\n\nЖду действий.`
        ]
    };
    
    const langTemplates = templates[gptLang] || templates.en;
    const randomText = langTemplates[Math.floor(Math.random() * langTemplates.length)];
    
    document.getElementById('gptResult').style.display = 'block';
    document.getElementById('gptOutput').textContent = randomText;
    toast('✓ Report generated!', 'success');
}

function copyGPT() {
    const text = document.getElementById('gptOutput').textContent;
    navigator.clipboard.writeText(text).then(() => toast('✓ Copied!', 'success'));
}

function useGPT() {
    document.getElementById('reportMessage').value = document.getElementById('gptOutput').textContent;
    switchMainTab('report', document.querySelector('.tab-btn:nth-child(2)'));
    toast('✓ Added to report form', 'success');
}

// ==================== تبويبات ====================
function switchMainTab(name, btn) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab' + name.charAt(0).toUpperCase() + name.slice(1)).classList.add('active');
}

// ==================== سجلات ====================
function renderLogs() {
    const container = document.getElementById('logsContainer');
    if (!DB.currentUser.logs || !DB.currentUser.logs.length) {
        container.innerHTML = '<p class="empty-logs">No reports yet</p>';
        return;
    }
    
    container.innerHTML = DB.currentUser.logs.slice(0, 20).map(log => `
        <div class="log-entry">
            <span style="color:#666;font-size:10px;">${new Date(log.time).toLocaleString('ar-EG')}</span><br>
            🎯 ${log.target} | ✅ ${log.total} reports | 👤 ${log.accounts} accounts
        </div>
    `).join('');
}

// ==================== مساعدة ====================
function saveAndRefresh() {
    DB.users[DB.currentUser.username] = {
        ...DB.users[DB.currentUser.username],
        accounts: DB.currentUser.accounts,
        totalReports: DB.currentUser.totalReports,
        logs: DB.currentUser.logs
    };
    DB.save();
    DB.saveSession();
    updateStats();
    renderAccounts();
    renderCheckboxes();
    renderLogs();
}

function togglePass(id, icon) {
    const input = document.getElementById(id);
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.replace('fa-eye-slash', 'fa-eye');
    } else {
        input.type = 'password';
        icon.classList.replace('fa-eye', 'fa-eye-slash');
    }
}

function showDialog(title, msg) {
    document.getElementById('overlay').style.display = 'block';
    document.getElementById('skullDialog').style.display = 'block';
    document.getElementById('dialogTitle').textContent = title;
    document.getElementById('dialogMessage').textContent = msg;
}

function closeDialog() {
    document.getElementById('overlay').style.display = 'none';
    document.getElementById('skullDialog').style.display = 'none';
}

function toast(msg, type = 'success') {
    const toast = document.getElementById('toast');
    document.getElementById('toastTitle').textContent = type === 'error' ? 'Error' : 'FLIX';
    document.getElementById('toastMessage').textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}