<template>
  <div class="app">
    <!-- Header: logo + judul + deskripsi -->
    <div class="header">
      <img 
        src="/src/assets/icon_checklist.png" 
        alt="App Logo" 
        class="logo" 
      />
      <div>
        <h1 style="margin:0">ClearList</h1>
        <small style="color: #3A6F43; font-weight: 400;">Organize your day, boost productivity, and clear your goals with ease.</small>
      </div>
    </div>

    <!-- Area input -->
    <div class="new-todo">
      <div class="form-left">
        <!-- Enter juga akan memanggil addTodo -->
        <input v-model="title" @keydown.enter="addTodo" class="input" placeholder="To-do title (required)" />
        <textarea v-model="description" rows="2" class="input" placeholder="Description (optional)"></textarea>
      </div>

      <!-- Tombol add new -->
      <div class="form-bottom">
        <button class="btn-add" @click="addTodo">Add new tasks</button>
        <div style="height:8px"></div>
      </div>
    </div>
    
    <!-- Total task -->
    <div class="todo-complete">
      <div><span>{{ todos.length }} total tasks</span></div>
    </div>

    <!-- Completed & Uncompleted + tombol clear completed -->
    <div class="todo-stats">
      <div>
        <button
          class="badge"
          :class="{ active: filter === 'completed' }"
          @click="toggleFilter('completed')"
          title="Tampilkan hanya tugas yang sudah selesai"
        >
          {{ completed }} Completed
        </button>

        <button
          class="badge"
          :class="{ active: filter === 'uncompleted' }"
          @click="toggleFilter('uncompleted')"
          title="Tampilkan hanya tugas yang belum selesai"
        >
          {{ remaining }} Uncompleted
        </button>
      </div>

      <div>
        <!-- Panggil clearCompleted untuk hapus semua yang selesai -->
        <button @click="clearCompleted" style="background:transparent;border:none;cursor:pointer;color:var(--green-dark)">Clear Completed</button>
      </div>
    </div>

    <!-- Daftar todo -->
    <div class="list">
      <!-- Pesan bila belum ada todo (setelah filter diterapkan, masih pakai todos asli untuk empty hint) -->
      <div v-if="filteredSortedTodos.length === 0" class="empty">
        <!-- Jika ada filter aktif tapi hasil kosong beri pesan yang sesuai -->
        <template v-if="filter === 'completed'">Nothing’s done yet... time to get moving 💪🔥</template>
        <template v-else-if="filter === 'uncompleted'">All clear! No pending tasks — nap time 💤🙌</template>
        <template v-else>Your to-do list is empty — let’s get productive!✨</template>
      </div>

      <!-- Render setiap todo pake komponen TodoItem (pakai hasil filter+sort) -->
      <TodoItem
        v-for="t in filteredSortedTodos"
        :key="t.id"
        :todo="t"
        @update-todo="updateTodo"
        @delete-todo="deleteTodo"
      />
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import TodoItem from './components/ToDoItem.vue' // komponen child untuk tiap item

// Kunci localStorage supaya data persist di browser
const STORAGE_KEY = 'todo-vue-2025'

export default {
  components: { TodoItem },
  setup() {
    // state reaktif
    const todos = ref([])        // array todo
    const title = ref('')        // input judul baru
    const description = ref('')  // input deskripsi baru

    // filter state: 'all' | 'completed' | 'uncompleted'
    const filter = ref('all')

    // --- Load data dari localStorage saat komponen dipasang ---
    onMounted(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) todos.value = JSON.parse(raw)
      } catch (e) { console.error('load error', e) }
    })

    // --- Simpan otomatis ke localStorage saat todos berubah ---
    watch(todos, (v) => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(v)) } catch(e) {}
    }, { deep: true })

    // Fungsi menambah todo baru
    function addTodo() {
      const t = title.value && title.value.trim()
      // validasi: judul wajib
      if (!t) {
        // alert sederhana; bisa diganti dengan UI error nanti
        alert('Title is required')
        return
      }
      // tambahkan di awal array supaya muncul paling atas
      todos.value.unshift({
        id: Date.now(), // id sederhana pakai timestamp
        title: t,
        description: description.value.trim(),
        completed: false,
        createdAt: new Date().toISOString()
      })
      // reset input setelah menambah
      title.value = ''
      description.value = ''
    }

    // Saat child (TodoItem) mengirim perubahan, update data di array
    function updateTodo(updated) {
      const idx = todos.value.findIndex(x => x.id === updated.id)
      if (idx !== -1) todos.value.splice(idx, 1, updated)
    }

    // Hapus satu todo berdasarkan id
    function deleteTodo(id) {
      todos.value = todos.value.filter(x => x.id !== id)
    }

    // Hapus semua todo yang sudah selesai
    function clearCompleted() {
      if (!confirm('Delete all completed tasks?')) return
      todos.value = todos.value.filter(t => !t.completed)
    }

    // Hitung sisa dan selesai menggunakan computed
    const remaining = computed(() => todos.value.filter(t => !t.completed).length)
    const completed = computed(() => todos.value.filter(t => t.completed).length)

    // sortedTodos tetap menyimpan urutan dasar (unfinished first, newest first)
    const sortedTodos = computed(() => {
      return [...todos.value].sort((a,b) => {
        if (a.completed === b.completed) return new Date(b.createdAt) - new Date(a.createdAt)
        return a.completed ? 1 : -1
      })
    })

    // filtered + sorted berdasarkan nilai filter
    const filteredSortedTodos = computed(() => {
      let list = sortedTodos.value
      if (filter.value === 'completed') {
        list = list.filter(t => t.completed)
      } else if (filter.value === 'uncompleted') {
        list = list.filter(t => !t.completed)
      }
      return list
    })

    // klik badge akan mengaktifkan filter, klik lagi akan reset ke all
    function toggleFilter(type) {
      if (filter.value === type) filter.value = 'all'
      else filter.value = type
    }

    // kembalikan variabel & fungsi supaya bisa dipakai di template
    return {
      todos,
      title,
      description,
      addTodo,
      updateTodo,
      deleteTodo,
      clearCompleted,
      remaining,
      completed,
      sortedTodos,
      filteredSortedTodos,
      filter,
      toggleFilter
    }
  }
}
</script>

<style scoped>

</style>
