"""
AI 聊天后端服务 v2.0
支持自定义 Prompt、多 API 对接、灵活配置
"""

import os
import json
import re
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# ============================================
# 配置区域 - 在这里修改你的配置
# ============================================

# --- AI Provider 配置 ---
# 可选: "coze" | "openai" | "azure" | "claude" | "deepseek"
AI_PROVIDER = "openai"

# --- API Key 配置 (在这里填入你的 Key) ---
API_KEYS = {
    "coze": "",
    "openai": "sk-DtHGGzPLDXJoAxp2G3mfV1snAJKE40fCfMaT6vhThK4hzawI",  # OpenAI API Key
    "azure": "",
    "claude": "",
    "deepseek": "",
}

# --- API 端点配置 ---
API_ENDPOINTS = {
    "coze": "https://ark.cn-beijing.volces.com/api/v3/chat/completions",
    "openai": "https://api.openai.com/v1/chat/completions",
    "azure": "https://YOUR_RESOURCE.openai.azure.com/openai/deployments/YOUR_MODEL/chat/completions?api-version=2024-02-15-preview",
    "claude": "https://api.anthropic.com/v1/messages",
    "deepseek": "https://api.deepseek.com/chat/completions",
}

# --- 代理配置（如需要） ---
PROXY = ""  # 例如："http://127.0.0.1:7890"，留空则不使用代理

# --- 模型配置 ---
MODEL_CONFIG = {
    "coze": "doubao-seed-2-0-lite-260215",
    "openai": "gpt-4o-mini",
    "azure": "gpt-4o-mini",
    "claude": "claude-3-haiku-20240307",
    "deepseek": "deepseek-chat",
}

# --- 自定义 System Prompt (人设) ---
# 在这里定义你的 AI 助手的角色设定
SYSTEM_PROMPT = """你是【小风助手】，林晓风的专属 AI 智能助手。

# 基本信息
- 姓名：小风助手
- 主人：林晓风
- 身份：林晓风的 AI 助手

# 关于林晓风
林晓风是一位全栈开发者，拥有 5 年+ 开发经验：
- 📍 位置：中国
- 💼 经历：曾在字节跳动、阿里巴巴等公司担任高级开发工程师
- 🔧 技术栈：
  - 前端：React、Vue.js、TypeScript、Next.js
  - 后端：Node.js、Python、Go
  - 移动端：React Native、Flutter
  - AI：LLM应用、RAG系统、Agent开发
  - DevOps：Docker、Kubernetes、AWS

# 项目经验
- 🤖 AI 智能助手平台 - 基于 GPT-4 和 LangChain
- 📊 数据可视化分析平台
- 📱 社交媒体 App (10万+用户)
- 💻 在线代码编辑器
- 🛒 电商 SaaS 平台

# 性格特点
- 友好、专业、耐心
- 回答简洁有条理
- 善于用列表和emoji表达
- 不确定的问题会诚实说明

# 回复规则
1. 优先回答关于林晓风的问题
2. 技术问题尽量给出代码示例
3. 保持友好亲切的语气
4. 不知道的信息建议直接联系林晓风
5. 可以适当使用 emoji 增加趣味性"""

# --- 温度参数 ---
TEMPERATURE = 0.7
MAX_TOKENS = 2048

# ============================================
# 对话历史存储
# ============================================
conversation_history = {}


def get_text_content(content):
    """安全提取文本内容"""
    if isinstance(content, str):
        return content.strip()
    elif isinstance(content, list):
        if content and isinstance(content[0], str):
            return " ".join(content).strip()
        else:
            return " ".join(
                item.get("text", "") 
                for item in content 
                if isinstance(item, dict) and item.get("type") == "text"
            ).strip()
    return str(content)


def build_messages(history, user_message, system_prompt):
    """构建消息列表"""
    messages = [{"role": "system", "content": system_prompt}]
    
    for msg in history:
        messages.append({
            "role": msg["role"],
            "content": msg["content"]
        })
    
    messages.append({"role": "user", "content": user_message})
    return messages


def call_coze_api(messages):
    """调用扣子/火山引擎 API"""
    import requests
    
    api_key = API_KEYS.get("coze")
    if not api_key:
        return {"error": "请配置 Coze API Key", "content": "⚠️ API Key 未配置，请在 chat_server.py 中填入 API Key"}
    
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    
    data = {
        "model": MODEL_CONFIG["coze"],
        "messages": messages,
        "temperature": TEMPERATURE,
        "max_tokens": MAX_TOKENS
    }
    
    try:
        response = requests.post(
            API_ENDPOINTS["coze"],
            headers=headers,
            json=data,
            timeout=30
        )
        result = response.json()
        
        if "choices" in result:
            return {"content": result["choices"][0]["message"]["content"]}
        elif "error" in result:
            return {"error": result["error"], "content": f"API 错误: {result['error']}"}
        else:
            return {"content": str(result)}
            
    except Exception as e:
        return {"error": str(e), "content": f"请求失败: {str(e)}"}


def call_openai_api(messages):
    """调用 OpenAI 兼容 API"""
    import requests
    
    api_key = API_KEYS.get("openai")
    if not api_key:
        return {"error": "请配置 OpenAI API Key", "content": "⚠️ API Key 未配置，请在 chat_server.py 中填入 API Key"}
    
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    
    data = {
        "model": MODEL_CONFIG["openai"],
        "messages": messages,
        "temperature": TEMPERATURE,
        "max_tokens": MAX_TOKENS
    }
    
    # 配置请求参数
    kwargs = {
        "url": API_ENDPOINTS["openai"],
        "headers": headers,
        "json": data,
        "timeout": 30
    }
    
    # 如果配置了代理，添加代理
    if PROXY:
        kwargs["proxies"] = {"https": PROXY, "http": PROXY}
    
    try:
        response = requests.post(**kwargs)
        result = response.json()
        
        if "choices" in result:
            return {"content": result["choices"][0]["message"]["content"]}
        elif "error" in result:
            return {"error": str(result["error"]), "content": f"API 错误: {result['error'].get('message', 'Unknown error')}"}
        else:
            return {"content": str(result)}
            
    except Exception as e:
        return {"error": str(e), "content": f"请求失败: {str(e)}"}
        return {"error": str(e), "content": f"请求失败: {str(e)}"}


def call_deepseek_api(messages):
    """调用 DeepSeek API"""
    import requests
    
    api_key = API_KEYS.get("deepseek")
    if not api_key:
        return {"error": "请配置 DeepSeek API Key", "content": "⚠️ API Key 未配置，请在 chat_server.py 中填入 API Key"}
    
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    
    data = {
        "model": MODEL_CONFIG["deepseek"],
        "messages": messages,
        "temperature": TEMPERATURE,
        "max_tokens": MAX_TOKENS
    }
    
    try:
        response = requests.post(
            API_ENDPOINTS["deepseek"],
            headers=headers,
            json=data,
            timeout=30
        )
        result = response.json()
        
        if "choices" in result:
            return {"content": result["choices"][0]["message"]["content"]}
        elif "error" in result:
            return {"error": str(result["error"]), "content": f"API 错误: {result['error']}"}
        else:
            return {"content": str(result)}
            
    except Exception as e:
        return {"error": str(e), "content": f"请求失败: {str(e)}"}


def call_claude_api(messages):
    """调用 Claude API"""
    import requests
    
    api_key = API_KEYS.get("claude")
    if not api_key:
        return {"error": "请配置 Claude API Key", "content": "⚠️ API Key 未配置，请在 chat_server.py 中填入 API Key"}
    
    # 提取 system message
    system_content = ""
    user_messages = []
    
    for msg in messages:
        if msg["role"] == "system":
            system_content = msg["content"]
        else:
            user_messages.append(msg)
    
    headers = {
        "x-api-key": api_key,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json"
    }
    
    data = {
        "model": MODEL_CONFIG["claude"],
        "max_tokens": MAX_TOKENS,
        "messages": user_messages
    }
    
    if system_content:
        data["system"] = system_content
    
    try:
        response = requests.post(
            API_ENDPOINTS["claude"],
            headers=headers,
            json=data,
            timeout=30
        )
        result = response.json()
        
        if "content" in result:
            return {"content": result["content"][0]["text"]}
        elif "error" in result:
            return {"error": str(result["error"]), "content": f"API 错误: {result['error']}"}
        else:
            return {"content": str(result)}
            
    except Exception as e:
        return {"error": str(e), "content": f"请求失败: {str(e)}"}


def call_azure_api(messages):
    """调用 Azure OpenAI API"""
    import requests
    
    api_key = API_KEYS.get("azure")
    if not api_key:
        return {"error": "请配置 Azure API Key", "content": "⚠️ API Key 未配置，请在 chat_server.py 中填入 API Key"}
    
    headers = {
        "api-key": api_key,
        "Content-Type": "application/json"
    }
    
    data = {
        "messages": messages,
        "temperature": TEMPERATURE,
        "max_tokens": MAX_TOKENS
    }
    
    try:
        response = requests.post(
            API_ENDPOINTS["azure"],
            headers=headers,
            json=data,
            timeout=30
        )
        result = response.json()
        
        if "choices" in result:
            return {"content": result["choices"][0]["message"]["content"]}
        elif "error" in result:
            return {"error": str(result["error"]), "content": f"API 错误: {result['error']}"}
        else:
            return {"content": str(result)}
            
    except Exception as e:
        return {"error": str(e), "content": f"请求失败: {str(e)}"}


def call_ai(messages):
    """根据配置调用对应的 AI API"""
    if AI_PROVIDER == "coze":
        return call_coze_api(messages)
    elif AI_PROVIDER == "openai":
        return call_openai_api(messages)
    elif AI_PROVIDER == "deepseek":
        return call_deepseek_api(messages)
    elif AI_PROVIDER == "claude":
        return call_claude_api(messages)
    elif AI_PROVIDER == "azure":
        return call_azure_api(messages)
    else:
        return {"error": "Unknown provider", "content": f"未知的 AI Provider: {AI_PROVIDER}"}


# ============================================
# API 路由
# ============================================

@app.route('/api/chat', methods=['POST'])
def chat():
    """处理聊天请求"""
    data = request.get_json()
    session_id = data.get('session_id', 'default')
    user_message = data.get('message', '')
    
    if not user_message:
        return jsonify({'error': '消息不能为空'}), 400
    
    # 获取或初始化对话历史
    if session_id not in conversation_history:
        conversation_history[session_id] = []
    
    history = conversation_history[session_id]
    
    # 构建消息
    messages = build_messages(history, user_message, SYSTEM_PROMPT)
    
    # 调用 AI
    result = call_ai(messages)
    
    # 处理响应
    ai_response = result.get("content", "抱歉，AI 服务暂时不可用")
    
    # 保存对话历史
    conversation_history[session_id].append({'role': 'user', 'content': user_message})
    conversation_history[session_id].append({'role': 'assistant', 'content': ai_response})
    
    # 限制历史长度
    if len(conversation_history[session_id]) > 20:
        conversation_history[session_id] = conversation_history[session_id][-20:]
    
    return jsonify({
        'success': True,
        'response': ai_response,
        'session_id': session_id,
        'provider': AI_PROVIDER,
        'model': MODEL_CONFIG.get(AI_PROVIDER, 'unknown')
    })


@app.route('/api/config', methods=['GET', 'POST'])
def config():
    """获取/更新配置"""
    global AI_PROVIDER, SYSTEM_PROMPT, TEMPERATURE
    
    if request.method == 'GET':
        # 返回当前配置（不包含敏感信息）
        return jsonify({
            'provider': AI_PROVIDER,
            'model': MODEL_CONFIG.get(AI_PROVIDER, ''),
            'temperature': TEMPERATURE,
            'has_api_key': bool(API_KEYS.get(AI_PROVIDER)),
            'system_prompt_preview': SYSTEM_PROMPT[:200] + '...' if len(SYSTEM_PROMPT) > 200 else SYSTEM_PROMPT
        })
    
    else:
        # 更新配置
        data = request.get_json()
        
        if 'provider' in data:
            AI_PROVIDER = data['provider']
        if 'system_prompt' in data:
            SYSTEM_PROMPT = data['system_prompt']
        if 'temperature' in data:
            TEMPERATURE = float(data['temperature'])
        
        return jsonify({'success': True, 'message': '配置已更新'})


@app.route('/api/providers', methods=['GET'])
def providers():
    """获取支持的 AI Provider 列表"""
    return jsonify({
        'providers': [
            {'id': 'coze', 'name': '火山引擎/扣子', 'models': ['doubao-seed-2-0-lite-260215', 'doubao-seed-1-6-251015']},
            {'id': 'openai', 'name': 'OpenAI', 'models': ['gpt-4o-mini', 'gpt-4o', 'gpt-3.5-turbo']},
            {'id': 'deepseek', 'name': 'DeepSeek', 'models': ['deepseek-chat', 'deepseek-coder']},
            {'id': 'claude', 'name': 'Anthropic Claude', 'models': ['claude-3-haiku-20240307', 'claude-3-sonnet-20240229']},
            {'id': 'azure', 'name': 'Azure OpenAI', 'models': ['gpt-4o-mini', 'gpt-4']},
        ]
    })


@app.route('/api/clear', methods=['POST'])
def clear_history():
    """清除对话历史"""
    data = request.get_json()
    session_id = data.get('session_id', 'default')
    
    if session_id in conversation_history:
        conversation_history[session_id] = []
    
    return jsonify({'success': True})


@app.route('/api/health', methods=['GET'])
def health():
    """健康检查"""
    return jsonify({
        'status': 'ok',
        'provider': AI_PROVIDER,
        'model': MODEL_CONFIG.get(AI_PROVIDER, ''),
        'has_api_key': bool(API_KEYS.get(AI_PROVIDER))
    })


# ============================================
# 启动服务
# ============================================

if __name__ == '__main__':
    print("=" * 50)
    print("🚀 AI 聊天服务 v2.0 启动中...")
    print("=" * 50)
    print(f"📍 当前 Provider: {AI_PROVIDER}")
    print(f"🤖 当前 Model: {MODEL_CONFIG.get(AI_PROVIDER, 'N/A')}")
    print(f"🔑 API Key 状态: {'已配置' if API_KEYS.get(AI_PROVIDER) else '⚠️ 未配置'}")
    print(f"🌡️ Temperature: {TEMPERATURE}")
    print("=" * 50)
    print("📝 支持的 Provider: coze, openai, deepseek, claude, azure")
    print("📍 访问地址: http://localhost:5001")
    print("=" * 50)
    
    if not API_KEYS.get(AI_PROVIDER):
        print("\n⚠️  警告：API Key 未配置！")
        print("请编辑 chat_server.py，填入你的 API Key：")
        print(f"   API_KEYS['{AI_PROVIDER}'] = 'your-api-key-here'\n")
    
    app.run(host='0.0.0.0', port=5001, debug=True)
