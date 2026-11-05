<script>
import { provide } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import Firebase from './firebase/firebase'
import TestFcm from './components/FCM.vue'

export default {
  components: {
    TestFcm
  },
  //options api
  provide:
  {
    firebase: Firebase
  },
  //composition api
  setup() {
    provide('firebase', Firebase)
  }
}
</script>

<template>
  <RouterView />
</template>
