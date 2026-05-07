/* ===================================
   林晓风个人作品集 - 交互脚本
   支持真实 AI 对话 (调用后端 API)
   =================================== */

// === 配置 ===
const API_BASE = 'http://localhost:5001/api';
let sessionId = 'session_' + Date.now();
let isLoading = false;

// === 加载动画 ===
document.addEventListener('DOMContentLoaded', () => {
    const loader = document.getElementById('loader');
    
    window.addEventListener('load', () => {
        setTimeout(() => {
            loader.classList.add('hidden');
        }, 800);
    });
    
    setTimeout(() => {
        loader.classList.add('hidden');
    }, 3000);
    
    // 检查 AI 服务是否可用
    checkAIService();
});

// === 检查 AI 服务 ===
async function checkAIService() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        if (response.ok) {
            console.log('✅ AI 服务已连接');
        }
    } catch (error) {
        console.log('⚠️ AI 服务未连接，将使用离线模式');
        // 显示离线提示
        const statusEl = document.querySelector('.chat-header p.text-green-400');
        if (statusEl) {
            statusEl.innerHTML = '<span class="text-yellow-400">⚠️ 离线模式</span>';
        }
    }
}

// === 打字机效果 ===
const typingTexts = [
    '全栈开发者',
    'AI 应用专家',
    '技术极客',
    '创新者'
];

let textIndex = 0;
let charIndex = 0;
let isDeleting = false;
const typingElement = document.getElementById('typing');

function type() {
    const currentText = typingTexts[textIndex];
    
    if (isDeleting) {
        typingElement.textContent = currentText.substring(0, charIndex - 1);
        charIndex--;
    } else {
        typingElement.textContent = currentText.substring(0, charIndex + 1);
        charIndex++;
    }
    
    let typeSpeed = isDeleting ? 50 : 100;
    
    if (!isDeleting && charIndex === currentText.length) {
        typeSpeed = 2000;
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        textIndex = (textIndex + 1) % typingTexts.length;
        typeSpeed = 500;
    }
    
    setTimeout(type, typeSpeed);
}

type();

// === 导航栏滚动效果 ===
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// === 移动端菜单 ===
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
    const icon = mobileMenuBtn.querySelector('i');
    if (mobileMenu.classList.contains('hidden')) {
        icon.className = 'fas fa-bars text-xl';
    } else {
        icon.className = 'fas fa-times text-xl';
    }
});

mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileMenuBtn.querySelector('i').className = 'fas fa-bars text-xl';
    });
});

// === 平滑滚动 ===
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// === 数字滚动动画 ===
const animateCounter = (element, target) => {
    let current = 0;
    const increment = target / 60;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 30);
};

const statNumbers = document.querySelectorAll('.stat-number');
const observerOptions = {
    threshold: 0.5,
    rootMargin: '0px'
};

const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const target = parseInt(entry.target.dataset.target);
            animateCounter(entry.target, target);
            statObserver.unobserve(entry.target);
        }
    });
}, observerOptions);

statNumbers.forEach(stat => statObserver.observe(stat));

// === 技能进度条动画 ===
const expertiseProgressBars = document.querySelectorAll('.expertise-progress');
const progressObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const width = entry.target.dataset.width;
            entry.target.style.width = width + '%';
            progressObserver.unobserve(entry.target);
        }
    });
}, observerOptions);

expertiseProgressBars.forEach(bar => progressObserver.observe(bar));

// === 滚动显示动画 ===
const animatedElements = document.querySelectorAll('.glass-card, .stat-card, .expertise-card, .project-card');

const scrollRevealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, { threshold: 0.1 });

animatedElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    scrollRevealObserver.observe(el);
});

// ===================================
// === AI 聊天功能 (调用后端 API) ===
// ===================================

const chatToggle = document.getElementById('chat-toggle');
const chatWindow = document.getElementById('chat-window');
const chatClose = document.getElementById('chat-close');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const chatMessages = document.getElementById('chat-messages');
const quickQuestions = document.getElementById('quick-questions');

// 切换聊天窗口
chatToggle.addEventListener('click', () => {
    chatWindow.classList.toggle('hidden');
    if (!chatWindow.classList.contains('hidden')) {
        chatInput.focus();
    }
});

chatClose.addEventListener('click', () => {
    chatWindow.classList.add('hidden');
});

// === 发送消息到 AI ===
async function sendMessage(message) {
    if (!message.trim() || isLoading) return;
    
    // 添加用户消息
    addUserMessage(message);
    
    // 隐藏快捷问题
    quickQuestions.style.display = 'none';
    
    // 显示加载状态
    isLoading = true;
    const loadingEl = showLoading();
    
    try {
        const response = await fetch(`${API_BASE}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                session_id: sessionId,
                message: message
            })
        });
        
        const data = await response.json();
        
        // 移除加载动画
        removeLoading(loadingEl);
        
        if (data.success) {
            addAIMessage(data.response);
        } else {
            addAIMessage('抱歉，AI 服务暂时不可用。请确保后端服务已启动 (python chat_server.py)');
        }
    } catch (error) {
        removeLoading(loadingEl);
        addAIMessage('⚠️ 无法连接到 AI 服务。请启动后端服务：\n\n```bash\ncd assets/portfolio\npython chat_server.py\n```\n\n然后刷新页面重试。');
    } finally {
        isLoading = false;
    }
}

// 添加用户消息
function addUserMessage(text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'flex gap-3 justify-end';
    msgDiv.innerHTML = `
        <div class="user-message">${escapeHtml(text)}</div>
        <div class="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center flex-shrink-0">
            <i class="fas fa-user text-white text-sm"></i>
        </div>
    `;
    chatMessages.appendChild(msgDiv);
    scrollToBottom();
}

// 添加 AI 消息
function addAIMessage(text) {
    // 支持换行
    const formattedText = text.replace(/\n/g, '<br>');
    const msgDiv = document.createElement('div');
    msgDiv.className = 'flex gap-3';
    msgDiv.innerHTML = `
        <div class="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center flex-shrink-0">
            <i class="fas fa-robot text-white text-sm"></i>
        </div>
        <div class="ai-message">${formattedText}</div>
    `;
    chatMessages.appendChild(msgDiv);
    scrollToBottom();
}

// 显示加载动画
function showLoading() {
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'flex gap-3 loading-message';
    loadingDiv.innerHTML = `
        <div class="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center flex-shrink-0">
            <i class="fas fa-robot text-white text-sm"></i>
        </div>
        <div class="ai-message flex items-center gap-2">
            <div class="loading-dot"></div>
            <div class="loading-dot"></div>
            <div class="loading-dot"></div>
        </div>
    `;
    chatMessages.appendChild(loadingDiv);
    scrollToBottom();
    return loadingDiv;
}

// 移除加载动画
function removeLoading(el) {
    if (el && el.parentNode) {
        el.parentNode.removeChild(el);
    }
}

// 滚动到底部
function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// HTML 转义
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 发送按钮
chatSend.addEventListener('click', () => {
    sendMessage(chatInput.value);
    chatInput.value = '';
});

// 回车发送
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage(chatInput.value);
        chatInput.value = '';
    }
});

// 快捷问题
quickQuestions.addEventListener('click', (e) => {
    if (e.target.classList.contains('quick-btn')) {
        const question = e.target.dataset.question;
        sendMessage(question);
    }
});

// ESC 关闭
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !chatWindow.classList.contains('hidden')) {
        chatWindow.classList.add('hidden');
    }
});

// === 鼠标跟随光效 ===
if (window.innerWidth > 768) {
    const cursor = document.createElement('div');
    cursor.style.cssText = `
        position: fixed;
        width: 200px;
        height: 200px;
        background: radial-gradient(circle, rgba(99, 102, 241, 0.1) 0%, transparent 70%);
        border-radius: 50%;
        pointer-events: none;
        z-index: -1;
        transform: translate(-50%, -50%);
        transition: opacity 0.3s ease;
    `;
    document.body.appendChild(cursor);
    
    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    });
}

// === 添加加载动画样式 ===
const style = document.createElement('style');
style.textContent = `
    .loading-dot {
        width: 8px;
        height: 8px;
        background: #a5b4fc;
        border-radius: 50%;
        animation: loading-bounce 1.4s infinite ease-in-out both;
    }
    .loading-dot:nth-child(1) { animation-delay: -0.32s; }
    .loading-dot:nth-child(2) { animation-delay: -0.16s; }
    @keyframes loading-bounce {
        0%, 80%, 100% { transform: scale(0); }
        40% { transform: scale(1); }
    }
`;
document.head.appendChild(style);
