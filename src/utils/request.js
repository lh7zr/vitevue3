import axios from 'axios'
import { ElMessage } from 'element-plus'

const request = axios.create({
  baseURL: '/api',
  timeout: 1000000000
})

// 请求拦截器 - 自动带上 token
request.interceptors.request.use(config => {
  const token = sessionStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// 响应拦截器 - 统一错误处理
request.interceptors.response.use(
  res => res.data,
  err => {
    const status = err.response?.status
    if (status === 401) ElMessage.error('登录已过期，请重新登录')
    else if (status === 422) ElMessage.error('请求参数错误')
    else ElMessage.error('网络异常，请检查服务器连接')
    return Promise.reject(err)
  }
)

export default request

