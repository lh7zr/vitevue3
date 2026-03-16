<template>
  <div class="cs-root">
    <!-- Ambient background orbs -->
    <div class="orb orb-1"></div>
    <div class="orb orb-2"></div>
    <div class="orb orb-3"></div>

    <!-- Header -->
    <header class="cs-header">
      <div class="header-glow"></div>
      <div class="header-content">
        <div class="header-badge">AI POWERED</div>
        <h1 class="header-title">电商客服系统</h1>
        <p class="header-sub">智能处理客户反馈，提供精准回复</p>
      </div>
    </header>

    <!-- Main layout -->
    <main class="cs-main">
      <!-- Chat Panel -->
      <div class="cs-chat-panel glass-card">
        <div class="panel-label">对话窗口</div>
        <div class="cs-messages" ref="messagesRef">
          <transition-group name="msg">
            <div
              v-for="(msg, i) in messages"
              :key="i"
              :class="['cs-message', msg.role]"
            >
              <div v-if="msg.role === 'bot'" class="cs-avatar bot">
                <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
              </div>
              <div :class="['cs-bubble', msg.role]">{{ msg.text }}</div>
              <div v-if="msg.role === 'user'" class="cs-avatar user">
                <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
              </div>
            </div>
          </transition-group>

          <div v-if="isTyping" class="cs-message bot">
            <div class="cs-avatar bot">
              <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            </div>
            <div class="cs-bubble bot typing-bubble">
              <span class="dot"></span><span class="dot"></span><span class="dot"></span>
            </div>
          </div>
        </div>

        <div class="cs-input-area">
          <div class="input-wrapper">
            <input
              v-model="inputText"
              class="cs-input"
              placeholder="请输入您的问题或反馈..."
              @keydown.enter="sendMessage"
            />
            <button
              class="cs-send-btn"
              :class="{ active: inputText.trim() }"
              @click="sendMessage"
            >
              <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
                <path d="M22 2L11 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
              </svg>
              发送
            </button>
          </div>
        </div>
      </div>

      <!-- Right Panel -->
      <div class="cs-right">
        <!-- Analysis -->
        <div class="cs-analysis glass-card">
          <div class="panel-label">分析结果</div>
          <div v-if="!analysisResult" class="analysis-empty">
            <div class="pulse-ring"></div>
            <span>等待用户输入...</span>
          </div>
          <div v-else class="analysis-result">
            <div :class="['result-badge', resultClass]">
              <span class="result-icon">{{ resultEmoji }}</span>
              <span>{{ analysisResult }}</span>
            </div>
            <p class="result-desc">{{ analysisDesc }}</p>
            <div class="confidence-bar">
              <div class="confidence-label">置信度</div>
              <div class="confidence-track">
                <div class="confidence-fill" :style="{ width: confidence + '%' }"></div>
              </div>
              <span class="confidence-val">{{ confidence }}%</span>
            </div>
          </div>
        </div>

        <!-- Examples -->
        <div class="cs-examples glass-card">
          <div class="panel-label">示例问题</div>
          <div class="examples-grid">
            <button
              v-for="tag in exampleTags"
              :key="tag.label"
              :class="['example-tag', tag.color, { selected: activeTag === tag.label }]"
              @click="selectTag(tag)"
            >
              <span class="tag-emoji">{{ tag.emoji }}</span>
              {{ tag.label }}
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'

const inputText = ref('')
const messagesRef = ref(null)
const analysisResult = ref('')
const analysisDesc = ref('')
const resultClass = ref('')
const resultEmoji = ref('')
const confidence = ref(0)
const isTyping = ref(false)
const activeTag = ref('')

const messages = ref([
  { role: 'bot', text: '您好！我是电商客服助手，请问有什么可以帮助您的吗？' }
])

const exampleTags = [
  { label: '物流问题',    emoji: '🚚', color: 'orange' },
  { label: '服务态度问题', emoji: '😤', color: 'red'    },
  { label: '支付问题',    emoji: '💳', color: 'blue'   },
  { label: '好评反馈',    emoji: '⭐', color: 'green'  },
  { label: '商品不符问题', emoji: '📦', color: 'purple' },
]

const categoryConfig = {
  '物流问题':    { class: 'orange', emoji: '🚚', desc: '检测到物流相关问题，已优先处理', conf: 94 },
  '服务态度问题': { class: 'red',    emoji: '😤', desc: '检测到服务投诉，转接专属客服', conf: 91 },
  '支付问题':    { class: 'blue',   emoji: '💳', desc: '检测到支付问题，请提供订单号', conf: 96 },
  '好评反馈':    { class: 'green',  emoji: '⭐', desc: '感谢您的正面反馈，已记录系统', conf: 98 },
  '商品不符问题': { class: 'purple', emoji: '📦', desc: '检测到商品问题，可申请退换货', conf: 89 },
}

const keywordMap = {
  '物流': '物流问题', '快递': '物流问题', '发货': '物流问题', '配送': '物流问题',
  '态度': '服务态度问题', '服务': '服务态度问题', '粗鲁': '服务态度问题',
  '支付': '支付问题', '付款': '支付问题', '退款': '支付问题',
  '好评': '好评反馈', '满意': '好评反馈', '棒': '好评反馈',
  '不符': '商品不符问题', '质量': '商品不符问题', '商品': '商品不符问题',
}

const replyMap = {
  '物流问题':    '您好，关于物流问题，我们会第一时间联系快递公司跟进，预计1-2个工作日内反馈结果，请耐心等待。',
  '服务态度问题': '非常抱歉给您带来不好的体验！我们会认真处理您的反馈并改进服务质量，感谢您的监督。',
  '支付问题':    '您好，关于支付问题，请提供订单号，我们将在24小时内核实处理，退款将原路返回。',
  '好评反馈':    '非常感谢您的认可与支持！您的好评是我们前进的动力，我们会继续努力为您服务！',
  '商品不符问题': '非常抱歉商品与描述不符！请拍照上传，我们将安排退换货，运费由我们承担。',
}

function detectCategory(text) {
  for (const [kw, cat] of Object.entries(keywordMap)) {
    if (text.includes(kw)) return cat
  }
  return null
}

async function sendMessage() {
  const text = inputText.value.trim()
  if (!text) return

  messages.value.push({ role: 'user', text })
  inputText.value = ''
  activeTag.value = ''

  const category = detectCategory(text)
  if (category) {
    const cfg = categoryConfig[category]
    analysisResult.value = category
    analysisDesc.value = cfg.desc
    resultClass.value = cfg.class
    resultEmoji.value = cfg.emoji
    confidence.value = 0
    setTimeout(() => { confidence.value = cfg.conf }, 100)
  } else {
    analysisResult.value = '其他问题'
    analysisDesc.value = '已记录您的问题，客服将尽快处理'
    resultClass.value = 'blue'
    resultEmoji.value = '💬'
    confidence.value = 0
    setTimeout(() => { confidence.value = 75 }, 100)
  }

  await nextTick()
  scrollToBottom()
  isTyping.value = true
  await nextTick()
  scrollToBottom()

  setTimeout(async () => {
    isTyping.value = false
    const reply = category ? replyMap[category] : '您好，感谢您的反馈，我们的客服人员将尽快与您联系处理，请保持手机畅通。'
    messages.value.push({ role: 'bot', text: reply })
    await nextTick()
    scrollToBottom()
  }, 1400)
}

function selectTag(tag) {
  activeTag.value = tag.label
  inputText.value = tag.label
}

function scrollToBottom() {
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=Noto+Sans+SC:wght@300;400;500;700&display=swap');

/* ── Root & Background ── */
.cs-root {
  min-height: 100vh;
  background: #080c14;
  font-family: 'Noto Sans SC', 'Sora', sans-serif;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.orb {
  position: fixed;
  border-radius: 50%;
  filter: blur(80px);
  pointer-events: none;
  z-index: 0;
}
.orb-1 {
  width: 500px; height: 500px;
  background: radial-gradient(circle, rgba(0,180,255,0.18) 0%, transparent 70%);
  top: -100px; left: -100px;
  animation: drift1 12s ease-in-out infinite alternate;
}
.orb-2 {
  width: 400px; height: 400px;
  background: radial-gradient(circle, rgba(0,255,180,0.12) 0%, transparent 70%);
  bottom: -80px; right: -80px;
  animation: drift2 15s ease-in-out infinite alternate;
}
.orb-3 {
  width: 300px; height: 300px;
  background: radial-gradient(circle, rgba(120,80,255,0.1) 0%, transparent 70%);
  top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  animation: drift3 18s ease-in-out infinite alternate;
}

@keyframes drift1 { from { transform: translate(0,0); } to { transform: translate(60px, 40px); } }
@keyframes drift2 { from { transform: translate(0,0); } to { transform: translate(-50px, -30px); } }
@keyframes drift3 { from { transform: translate(-50%,-50%) scale(1); } to { transform: translate(-50%,-50%) scale(1.3); } }

/* ── Glass Card ── */
.glass-card {
  background: rgba(255,255,255,0.04);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 20px;
  position: relative;
  z-index: 1;
}

.glass-card::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 20px;
  background: linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 60%);
  pointer-events: none;
}

/* ── Header ── */
.cs-header {
  position: relative;
  z-index: 2;
  padding: 36px 40px 32px;
  text-align: center;
  overflow: hidden;
}

.header-glow {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0,160,255,0.15) 0%, transparent 100%);
  pointer-events: none;
}

.header-content {
  position: relative;
  z-index: 1;
}

.header-badge {
  display: inline-block;
  font-family: 'Sora', sans-serif;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 3px;
  color: #00c8ff;
  border: 1px solid rgba(0,200,255,0.4);
  border-radius: 20px;
  padding: 4px 14px;
  margin-bottom: 14px;
  background: rgba(0,200,255,0.08);
  animation: fadeDown 0.6s ease both;
}

.header-title {
  font-family: 'Sora', 'Noto Sans SC', sans-serif;
  font-size: 36px;
  font-weight: 700;
  margin: 0 0 10px;
  background: linear-gradient(135deg, #ffffff 0%, #a0d8ff 50%, #00c8ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: -0.5px;
  animation: fadeDown 0.6s 0.1s ease both;
}

.header-sub {
  margin: 0;
  font-size: 14px;
  color: rgba(255,255,255,0.45);
  letter-spacing: 1.5px;
  animation: fadeDown 0.6s 0.2s ease both;
}

@keyframes fadeDown {
  from { opacity: 0; transform: translateY(-12px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* ── Panel Label ── */
.panel-label {
  font-family: 'Sora', sans-serif;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 2.5px;
  color: rgba(0,200,255,0.6);
  text-transform: uppercase;
  margin-bottom: 16px;
}

/* ── Main Layout ── */
.cs-main {
  display: flex;
  gap: 20px;
  padding: 0 28px 28px;
  flex: 1;
  align-items: flex-start;
  max-width: 1160px;
  width: 100%;
  margin: 0 auto;
  box-sizing: border-box;
  animation: fadeUp 0.7s 0.3s ease both;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* ── Chat Panel ── */
.cs-chat-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 24px;
  min-height: 500px;
}

/* ── Messages ── */
.cs-messages {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 360px;
  max-height: 400px;
  padding-right: 4px;
  scrollbar-width: thin;
  scrollbar-color: rgba(0,200,255,0.2) transparent;
}

.cs-messages::-webkit-scrollbar { width: 4px; }
.cs-messages::-webkit-scrollbar-track { background: transparent; }
.cs-messages::-webkit-scrollbar-thumb { background: rgba(0,200,255,0.2); border-radius: 4px; }

.cs-message {
  display: flex;
  align-items: flex-end;
  gap: 10px;
}

.cs-message.user { flex-direction: row-reverse; }

/* Avatar */
.cs-avatar {
  width: 34px; height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.cs-avatar svg { width: 18px; height: 18px; }

.cs-avatar.bot {
  background: linear-gradient(135deg, #0090ff, #00c8ff);
  color: #fff;
  box-shadow: 0 0 12px rgba(0,200,255,0.4);
}

.cs-avatar.user {
  background: linear-gradient(135deg, #00c896, #00e5b0);
  color: #fff;
  box-shadow: 0 0 12px rgba(0,200,150,0.4);
}

/* Bubble */
.cs-bubble {
  max-width: 68%;
  padding: 12px 16px;
  border-radius: 16px;
  font-size: 14px;
  line-height: 1.7;
  word-break: break-word;
}

.cs-bubble.bot {
  background: rgba(255,255,255,0.07);
  border: 1px solid rgba(255,255,255,0.1);
  color: rgba(255,255,255,0.88);
  border-bottom-left-radius: 4px;
}

.cs-bubble.user {
  background: linear-gradient(135deg, rgba(0,144,255,0.7), rgba(0,200,255,0.5));
  border: 1px solid rgba(0,200,255,0.3);
  color: #fff;
  border-bottom-right-radius: 4px;
}

/* Typing */
.typing-bubble {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 14px 18px;
}

.dot {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: rgba(0,200,255,0.7);
  animation: blink 1.2s infinite ease-in-out;
}
.dot:nth-child(2) { animation-delay: 0.2s; }
.dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes blink {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.5; }
  30% { transform: translateY(-5px); opacity: 1; }
}

/* Message transition */
.msg-enter-active { transition: all 0.3s ease; }
.msg-enter-from { opacity: 0; transform: translateY(10px); }

/* ── Input Area ── */
.cs-input-area {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255,255,255,0.06);
}

.input-wrapper {
  display: flex;
  gap: 10px;
  align-items: center;
}

.cs-input {
  flex: 1;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 12px;
  padding: 12px 18px;
  font-size: 14px;
  font-family: inherit;
  color: rgba(255,255,255,0.9);
  outline: none;
  transition: border-color 0.2s, background 0.2s;
}

.cs-input::placeholder { color: rgba(255,255,255,0.25); }

.cs-input:focus {
  border-color: rgba(0,200,255,0.5);
  background: rgba(0,200,255,0.05);
}

.cs-send-btn {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 12px 22px;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.1);
  background: rgba(255,255,255,0.06);
  color: rgba(255,255,255,0.4);
  font-size: 14px;
  font-family: inherit;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.25s;
  white-space: nowrap;
}

.cs-send-btn.active {
  background: linear-gradient(135deg, #0090ff, #00c8ff);
  border-color: transparent;
  color: #fff;
  box-shadow: 0 4px 20px rgba(0,200,255,0.35);
}

.cs-send-btn.active:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 24px rgba(0,200,255,0.5);
}

.cs-send-btn.active:active { transform: scale(0.97); }

/* ── Right Panel ── */
.cs-right {
  width: 290px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.cs-analysis, .cs-examples {
  padding: 22px;
}

/* Analysis empty */
.analysis-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 20px 0;
  color: rgba(255,255,255,0.25);
  font-size: 13px;
}

.pulse-ring {
  width: 36px; height: 36px;
  border-radius: 50%;
  border: 2px solid rgba(0,200,255,0.3);
  position: relative;
}

.pulse-ring::after {
  content: '';
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  border: 2px solid rgba(0,200,255,0.15);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.2); opacity: 0; }
}

/* Analysis result */
.analysis-result {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.result-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 30px;
  font-size: 13px;
  font-weight: 500;
  width: fit-content;
}

.result-badge.orange { background: rgba(255,160,0,0.15); border: 1px solid rgba(255,160,0,0.35); color: #ffb830; }
.result-badge.red    { background: rgba(255,80,80,0.15);  border: 1px solid rgba(255,80,80,0.35);  color: #ff7070; }
.result-badge.blue   { background: rgba(0,200,255,0.12);  border: 1px solid rgba(0,200,255,0.35);  color: #00c8ff; }
.result-badge.green  { background: rgba(0,220,150,0.12);  border: 1px solid rgba(0,220,150,0.35);  color: #00dc96; }
.result-badge.purple { background: rgba(160,100,255,0.15);border: 1px solid rgba(160,100,255,0.35);color: #b07aff; }

.result-icon { font-size: 16px; }

.result-desc {
  font-size: 12px;
  color: rgba(255,255,255,0.4);
  line-height: 1.6;
  margin: 0;
}

/* Confidence bar */
.confidence-bar {
  display: flex;
  align-items: center;
  gap: 8px;
}

.confidence-label {
  font-size: 11px;
  color: rgba(255,255,255,0.3);
  white-space: nowrap;
}

.confidence-track {
  flex: 1;
  height: 4px;
  background: rgba(255,255,255,0.08);
  border-radius: 4px;
  overflow: hidden;
}

.confidence-fill {
  height: 100%;
  background: linear-gradient(90deg, #0090ff, #00c8ff);
  border-radius: 4px;
  transition: width 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow: 0 0 8px rgba(0,200,255,0.6);
}

.confidence-val {
  font-size: 11px;
  font-family: 'Sora', sans-serif;
  color: rgba(0,200,255,0.7);
  white-space: nowrap;
}

/* ── Example Tags ── */
.examples-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.example-tag {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid rgba(255,255,255,0.1);
  background: rgba(255,255,255,0.04);
  color: rgba(255,255,255,0.55);
}

.example-tag:hover, .example-tag.selected {
  transform: translateY(-2px);
}

.example-tag.orange:hover, .example-tag.orange.selected { background: rgba(255,160,0,0.15); border-color: rgba(255,160,0,0.4); color: #ffb830; box-shadow: 0 4px 14px rgba(255,160,0,0.2); }
.example-tag.red:hover,    .example-tag.red.selected    { background: rgba(255,80,80,0.15);  border-color: rgba(255,80,80,0.4);  color: #ff7070; box-shadow: 0 4px 14px rgba(255,80,80,0.2); }
.example-tag.blue:hover,   .example-tag.blue.selected   { background: rgba(0,200,255,0.12);  border-color: rgba(0,200,255,0.4);  color: #00c8ff; box-shadow: 0 4px 14px rgba(0,200,255,0.2); }
.example-tag.green:hover,  .example-tag.green.selected  { background: rgba(0,220,150,0.12);  border-color: rgba(0,220,150,0.4);  color: #00dc96; box-shadow: 0 4px 14px rgba(0,220,150,0.2); }
.example-tag.purple:hover, .example-tag.purple.selected { background: rgba(160,100,255,0.15);border-color: rgba(160,100,255,0.4);color: #b07aff; box-shadow: 0 4px 14px rgba(160,100,255,0.2); }

.tag-emoji { font-size: 14px; }

/* ── Responsive ── */
@media (max-width: 768px) {
  .cs-main { flex-direction: column; padding: 0 16px 20px; }
  .cs-right { width: 100%; }
  .header-title { font-size: 26px; }
}
</style>
