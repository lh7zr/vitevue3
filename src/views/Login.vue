<template>
  <div class="login-root">
    <!-- Ambient orbs -->
    <div class="orb orb-1"></div>
    <div class="orb orb-2"></div>
    <div class="orb orb-3"></div>

    <!-- Grid overlay -->
    <div class="grid-overlay"></div>

    <div class="login-card glass-card">
      <!-- Logo area -->
      <div class="logo-area">
        <div class="logo-icon">
          <svg viewBox="0 0 40 40" fill="none" width="40" height="40">
            <circle cx="20" cy="20" r="18" stroke="url(#lg)" stroke-width="2"/>
            <path d="M13 20c0-3.9 3.1-7 7-7s7 3.1 7 7-3.1 7-7 7" stroke="url(#lg)" stroke-width="2" stroke-linecap="round"/>
            <circle cx="20" cy="20" r="3" fill="url(#lg)"/>
            <defs>
              <linearGradient id="lg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                <stop stop-color="#0090ff"/>
                <stop offset="1" stop-color="#00c8ff"/>
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div class="logo-text">
          <div class="logo-badge">AI POWERED</div>
          <h1 class="logo-title">电商客服系统</h1>
          <p class="logo-sub">登录以开始智能客服体验</p>
        </div>
      </div>

      <!-- Form -->
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        class="login-form"
        @submit.prevent="handleLogin"
      >
        <el-form-item prop="username">
          <div class="field-label">用户名</div>
          <el-input
            v-model="form.username"
            placeholder="请输入用户名"
            prefix-icon="User"
            class="cs-input"
            size="large"
          />
        </el-form-item>

        <el-form-item prop="password">
          <div class="field-label">密码</div>
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="Lock"
            show-password
            class="cs-input"
            size="large"
            @keydown.enter="handleLogin"
          />
        </el-form-item>

        <div class="form-options">
          <el-checkbox v-model="rememberMe" class="remember-check">记住我</el-checkbox>
          <span class="forgot-link">忘记密码？</span>
        </div>

        <el-button
          class="login-btn"
          :loading="loading"
          size="large"
          @click="handleLogin"
        >
          <span v-if="!loading">登 录</span>
          <span v-else>登录中...</span>
        </el-button>
      </el-form>

      <!-- Hint -->
      <p class="login-hint">请使用您的账号登录</p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import request from '../utils/request.js'

const router = useRouter()
const formRef = ref(null)
const loading = ref(false)
const rememberMe = ref(false)

const form = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function handleLogin() {
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      const token = await request.post('/login', null, {
        params: { username: form.username, password: form.password }
      })
      sessionStorage.setItem('token', token.result.token)
      sessionStorage.setItem('user', JSON.stringify({ username: form.username }))
      ElMessage.success('登录成功，欢迎回来！')
      router.push('/service')
    } catch {
      // 错误已由拦截器统一处理
    }
    loading.value = false
  })
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=Noto+Sans+SC:wght@300;400;500;700&display=swap');

.login-root {
  min-height: 100vh;
  background: #080c14;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Noto Sans SC', 'Sora', sans-serif;
  position: relative;
  overflow: hidden;
}

/* Orbs */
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
  top: -120px; left: -120px;
  animation: drift1 12s ease-in-out infinite alternate;
}
.orb-2 {
  width: 400px; height: 400px;
  background: radial-gradient(circle, rgba(0,255,180,0.1) 0%, transparent 70%);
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

@keyframes drift1 { from { transform: translate(0,0); } to { transform: translate(60px,40px); } }
@keyframes drift2 { from { transform: translate(0,0); } to { transform: translate(-50px,-30px); } }
@keyframes drift3 { from { transform: translate(-50%,-50%) scale(1); } to { transform: translate(-50%,-50%) scale(1.3); } }

/* Grid overlay */
.grid-overlay {
  position: fixed;
  inset: 0;
  background-image:
    linear-gradient(rgba(0,200,255,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0,200,255,0.03) 1px, transparent 1px);
  background-size: 40px 40px;
  pointer-events: none;
  z-index: 0;
}

/* Card */
.glass-card {
  background: rgba(255,255,255,0.04);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 24px;
  position: relative;
  z-index: 1;
}

.glass-card::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 24px;
  background: linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 60%);
  pointer-events: none;
}

.login-card {
  width: 420px;
  padding: 44px 40px 36px;
  animation: cardIn 0.6s cubic-bezier(0.34,1.56,0.64,1) both;
}

@keyframes cardIn {
  from { opacity: 0; transform: translateY(30px) scale(0.96); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

/* Logo */
.logo-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  margin-bottom: 36px;
}

.logo-icon {
  width: 64px; height: 64px;
  border-radius: 18px;
  background: rgba(0,144,255,0.1);
  border: 1px solid rgba(0,200,255,0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 30px rgba(0,200,255,0.15);
  animation: iconPulse 3s ease-in-out infinite;
}

@keyframes iconPulse {
  0%, 100% { box-shadow: 0 0 30px rgba(0,200,255,0.15); }
  50%       { box-shadow: 0 0 50px rgba(0,200,255,0.3); }
}

.logo-text {
  text-align: center;
}

.logo-badge {
  display: inline-block;
  font-family: 'Sora', sans-serif;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 3px;
  color: #00c8ff;
  border: 1px solid rgba(0,200,255,0.4);
  border-radius: 20px;
  padding: 3px 12px;
  margin-bottom: 10px;
  background: rgba(0,200,255,0.08);
}

.logo-title {
  font-family: 'Sora', 'Noto Sans SC', sans-serif;
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 6px;
  background: linear-gradient(135deg, #ffffff 0%, #a0d8ff 50%, #00c8ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.logo-sub {
  margin: 0;
  font-size: 13px;
  color: rgba(255,255,255,0.35);
  letter-spacing: 0.5px;
}

/* Form */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.field-label {
  font-size: 12px;
  font-weight: 500;
  color: rgba(255,255,255,0.45);
  letter-spacing: 1px;
  margin-bottom: 6px;
}

/* Override Element Plus input styles */
.login-form :deep(.el-input__wrapper) {
  background: rgba(255,255,255,0.05) !important;
  border: 1px solid rgba(255,255,255,0.1) !important;
  border-radius: 12px !important;
  box-shadow: none !important;
  padding: 4px 14px !important;
  transition: border-color 0.2s, background 0.2s;
}

.login-form :deep(.el-input__wrapper:hover) {
  border-color: rgba(0,200,255,0.3) !important;
}

.login-form :deep(.el-input__wrapper.is-focus) {
  border-color: rgba(0,200,255,0.6) !important;
  background: rgba(0,200,255,0.05) !important;
  box-shadow: 0 0 0 2px rgba(0,200,255,0.1) !important;
}

.login-form :deep(.el-input__inner) {
  color: rgba(255,255,255,0.9) !important;
  font-family: 'Noto Sans SC', sans-serif !important;
  font-size: 14px !important;
  background: transparent !important;
}

.login-form :deep(.el-input__inner::placeholder) {
  color: rgba(255,255,255,0.2) !important;
}

.login-form :deep(.el-input__prefix-inner .el-icon) {
  color: rgba(0,200,255,0.5) !important;
}

.login-form :deep(.el-form-item) {
  margin-bottom: 18px;
}

.login-form :deep(.el-form-item__error) {
  color: #ff7070;
  font-size: 12px;
}

/* Options row */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.remember-check :deep(.el-checkbox__label) {
  color: rgba(255,255,255,0.4);
  font-size: 13px;
}

.remember-check :deep(.el-checkbox__inner) {
  background: rgba(255,255,255,0.05);
  border-color: rgba(255,255,255,0.15);
}

.remember-check :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  background: #0090ff;
  border-color: #0090ff;
}

.forgot-link {
  font-size: 13px;
  color: rgba(0,200,255,0.6);
  cursor: pointer;
  transition: color 0.2s;
}

.forgot-link:hover {
  color: #00c8ff;
}

/* Login button */
.login-btn {
  width: 100%;
  height: 48px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #0070e0, #00c8ff) !important;
  color: #fff !important;
  font-size: 15px;
  font-family: 'Noto Sans SC', sans-serif;
  font-weight: 600;
  letter-spacing: 4px;
  cursor: pointer;
  transition: all 0.25s;
  box-shadow: 0 4px 24px rgba(0,144,255,0.35);
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(0,200,255,0.5);
}

.login-btn:active {
  transform: scale(0.98);
}

/* Hint */
.login-hint {
  text-align: center;
  margin: 20px 0 0;
  font-size: 12px;
  color: rgba(255,255,255,0.2);
  letter-spacing: 0.5px;
}
</style>
