<script setup lang="ts">
import {ref,reactive,onMounted,onUpdated} from "vue";
const num1 = ref(1)
onMounted(()=>{
  console.log('mount')//02
})
onUpdated(()=>{
  console.log('update')
})
console.log('create') //01挂在挂载

</script>

<template>
  <div>{{num1}}</div>
</template>
<style scoped>

</style>
