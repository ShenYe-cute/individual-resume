/* ===================================
   林晓风个人作品集 - 交互脚本
   原生 JavaScript
   =================================== */

// === 加载动画 ===
document.addEventListener('DOMContentLoaded', () => {
    const loader = document.getElementById('loader');
    
    // 页面加载完成后隐藏加载动画
    window.addEventListener('load', () => {
        setTimeout(() => {
            loader.classList.add('hidden');
        }, 800);
    });
    
    // 如果加载太慢，3秒后强制隐藏
    setTimeout(() => {
        loader.classList.add('hidden');
    }, 3000);
});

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
        typeSpeed = 2000; // 停顿时间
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

// 点击导航链接后关闭移动端菜单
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

// 使用 Intersection Observer 触发数字动画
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

// === AI 聊天功能 ===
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

// 发送消息
function sendMessage(message) {
    if (!message.trim()) return;
    
    // 添加用户消息
    const userMsg = document.createElement('div');
    userMsg.className = 'flex gap-3 justify-end';
    userMsg.innerHTML = `
        <div class="user-message">${message}</div>
        <div class="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center flex-shrink-0">
            <i class="fas fa-user text-white text-sm"></i>
        </div>
    `;
    chatMessages.appendChild(userMsg);
    
    // 滚动到底部
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    // 隐藏快捷问题区域
    quickQuestions.style.display = 'none';
    
    // 模拟 AI 思考
    setTimeout(() => {
        const aiResponse = getAIResponse(message);
        addAIMessage(aiResponse);
    }, 800 + Math.random() * 500);
}

// 添加 AI 消息
function addAIMessage(text) {
    const aiMsg = document.createElement('div');
    aiMsg.className = 'flex gap-3';
    aiMsg.innerHTML = `
        <div class="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center flex-shrink-0">
            <i class="fas fa-robot text-white text-sm"></i>
        </div>
        <div class="ai-message">${text}</div>
    `;
    chatMessages.appendChild(aiMsg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// AI 回复逻辑（基于关键词匹配）
function getAIResponse(message) {
    const msg = message.toLowerCase();
    
    if (msg.includes('技术') || msg.includes('擅长') || msg.includes('栈')) {
        return `<p>我擅长的技术栈包括：</p>
                <ul style="margin-top: 8px; margin-left: 16px;">
                    <li>前端：React、Vue.js、TypeScript</li>
                    <li>后端：Node.js、Python、Go</li>
                    <li>数据库：PostgreSQL、MongoDB、Redis</li>
                    <li>DevOps：Docker、Kubernetes、AWS</li>
                </ul>`;
    }
    
    if (msg.includes('项目') || msg.includes('做过') || msg.includes('作品')) {
        return `<p>我做过一些有趣的项目！</p>
                <p style="margin-top: 8px;">主要包括：</p>
                <ul style="margin-top: 8px; margin-left: 16px;">
                    <li>🤖 AI 智能助手平台 - 基于 GPT-4</li>
                    <li>📊 数据可视化分析平台</li>
                    <li>📱 社交媒体 App (10万+用户)</li>
                    <li>💻 在线代码编辑器</li>
                </ul>
                <p style="margin-top: 8px;">可以在项目页面查看更多细节哦～</p>`;
    }
    
    if (msg.includes('联系') || msg.includes('邮箱') || msg.includes('邮件')) {
        return `<p>可以通过以下方式联系我：</p>
                <ul style="margin-top: 8px; margin-left: 16px;">
                    <li>📧 邮箱：hello@linxiaofeng.com</li>
                    <li>💬 GitHub：github.com/linxiaofeng</li>
                    <li>💡 欢迎邮件交流技术问题！</li>
                </ul>`;
    }
    
    if (msg.includes('经验') || msg.includes('年') || msg.includes('工作')) {
        return `<p>我有 5 年+ 的开发经验！</p>
                <p style="margin-top: 8px;">曾在字节跳动、阿里巴巴等公司担任高级开发工程师，现在是一名独立开发者。</p>`;
    }
    
    if (msg.includes('你好') || msg.includes('hi') || msg.includes('hello')) {
        return `<p>你好！很高兴认识你 👋</p>
                <p style="margin-top: 8px;">有什么我可以帮你的吗？可以问我关于技术、项目或者联系我～</p>`;
    }
    
    if (msg.includes('帮助')) {
        return `<p>我可以帮你了解：</p>
                <ul style="margin-top: 8px; margin-left: 16px;">
                    <li>🔧 我的技术栈和专长</li>
                    <li>📂 过往项目经验</li>
                    <li>📧 联系方式</li>
                    <li>💼 工作经历</li>
                </ul>
                <p style="margin-top: 8px;">直接问我相关问题就好！</p>`;
    }
    
    // 默认回复
    return `<p>感谢你的消息！</p>
            <p style="margin-top: 8px;">如果你想了解更多关于我的信息，可以：</p>
            <ul style="margin-top: 8px; margin-left: 16px;">
                <li>👉 滚动到上方查看技能和项目</li>
                <li>💬 问我具体的问题</li>
                <li>📧 直接发邮件联系我</li>
            </ul>`;
}

// 发送按钮点击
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

// 快捷问题点击
quickQuestions.addEventListener('click', (e) => {
    if (e.target.classList.contains('quick-btn')) {
        const question = e.target.dataset.question;
        sendMessage(question);
    }
});

// === ESC 关闭聊天窗口 ===
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !chatWindow.classList.contains('hidden')) {
        chatWindow.classList.add('hidden');
    }
});

// === 鼠标跟随光效（桌面端） ===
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
