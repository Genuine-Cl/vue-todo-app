import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './style.css'
import App from './App.vue'
import router from './router'
import { vFocus } from './directives/focus'
const app = createApp(App)
import { vClickOutside } from './directives/clickOutside'   // ← 加这行
import { vLazy } from './directives/lazy'   // ← 加这行

app.directive('lazy', vLazy)
app.use(createPinia())
app.use(router)
app.directive('focus', vFocus)
app.mount('#app')
app.directive('click-outside', vClickOutside)
