import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx' // 引入 jsx 插件

export default defineConfig({
    plugins: [vue(), vueJsx()], // 添加插件
})
