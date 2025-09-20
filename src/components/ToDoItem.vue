<template>
  <!-- Kontainer utama untuk 1 item todo. -->
  <div class="todo-item" :class="{done: local.completed}">
    <div class="left">
      <!-- Checkbox untuk menandai selesai; v-model mengikat ke local.completed -->
      <input type="checkbox" v-model="local.completed" @change="emitUpdate" />
    </div>

    <div class="center">
      <!-- Jika tidak sedang edit, tampilkan view-mode -->
      <div v-if="!isEditing" class="view-mode">
        <div class="title-row">
          <!-- Judul todo; diberi class 'cross' jika selesai (untuk garis coret) -->
          <h3 :class="{cross: local.completed}">{{ local.title }}</h3>
          <div class="actions">
            <!-- Tombol edit dan hapus -->
            <button class="edit" @click="startEdit">✏️</button>
            <button class="delete" @click="onDelete">🗑️</button>
          </div>
        </div>

        <!-- Deskripsi hanya ditampilkan jika ada -->
        <p v-if="local.description" class="desc">{{ local.description }}</p>
      </div>

      <!-- Mode edit: input untuk judul + textarea untuk deskripsi -->
      <div v-else class="edit-mode">
        <input class="input" v-model="editTitle" placeholder="Title (required)" />
        <textarea class="input" v-model="editDesc" rows="2" placeholder="Description (optional)"></textarea>
        <div class="edit-actions">
          <!-- Simpan perubahan atau batal -->
          <button @click="saveEdit" class="btn-add">Simpan</button>
          <button @click="cancelEdit" class="btn-cancel">Batal</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, watch, reactive } from 'vue'

export default {
  name: 'TodoItem',
  props: {
    // menerima objek todo dari parent
    todo: { type: Object, required: true }
  },
  // event yang dikirimkan ke parent (update dan delete)
  emits: ['update-todo', 'delete-todo'],
  setup(props, { emit }) {
    // Buat salinan reaktif dari prop agar bisa dimodifikasi lokal tanpa langsung mengubah prop
    const local = reactive({ ...props.todo })

    // Jika nilai completed di parent berubah, sinkronkan ke local.completed
    watch(() => props.todo.completed, v => local.completed = v)

    // Mengirim event update ke parent dengan data todo terbaru
    function emitUpdate() {
      emit('update-todo', { ...local })
    }

    // --- Bagian edit ---
    const isEditing = ref(false)                // apakah sedang mode edit
    const editTitle = ref(local.title)         // input sementara untuk judul
    const editDesc = ref(local.description || '') // input sementara untuk deskripsi

    // Masuk mode edit: set nilai awal dari local
    function startEdit() {
      isEditing.value = true
      editTitle.value = local.title
      editDesc.value = local.description || ''
    }

    // Batal edit (kembali tanpa menyimpan)
    function cancelEdit() {
      isEditing.value = false
    }

    // Simpan hasil edit: validasi judul, update local, kirim event ke parent
    function saveEdit() {
      const t = editTitle.value && editTitle.value.trim()
      if (!t) {
        // Jika judul kosong, tampilkan peringatan
        alert('Title is required')
        return
      }
      local.title = t
      local.description = editDesc.value.trim()
      isEditing.value = false
      emit('update-todo', { ...local })
    }

    // Hapus item: minta konfirmasi lalu kirim id ke parent
    function onDelete() {
      if (confirm('Delete this task?')) emit('delete-todo', local.id)
    }

    // Kembalikan semua variabel dan fungsi yang akan dipakai di template
    return {
      local,
      emitUpdate,
      isEditing,
      editTitle,
      editDesc,
      startEdit,
      cancelEdit,
      saveEdit,
      onDelete
    }
  }
}
</script>

<style scoped>
.todo-item {
  display:flex;
  gap:12px;
  align-items:center;
  padding:12px;
  border-radius:12px;
  background: linear-gradient(180deg, rgba(255,255,255,0.9), rgba(255,255,255,0.95));
  border: 1px dashed rgba(89,172,119,0.06);
  box-shadow: 0 6px 12px rgba(89,172,119,0.04);
}

/* area kiri (checkbox) */
.left { display:flex; align-items:center; }

/* area tengah (judul + deskripsi) ambil sisa ruang */
.center { flex:1; }

/* baris judul: judul di kiri, aksi di kanan */
.title-row {
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:8px;
}

/* judul */
h3 { margin:0; font-size:16px; }

/* saat todo selesai, beri garis coret dan warna pudar */
.cross { text-decoration: line-through; color: rgba(0,0,0,0.35); }

/* deskripsi sedikit lebih kecil */
.desc { margin:6px 0 0 0; color: #444; opacity:0.9; font-size:14px; }

/* tombol edit/hapus tanpa border */
.actions button {
  background:transparent;
  border:none;
  cursor:pointer;
  font-size:16px;
}

/* input di edit mode */
.input { padding:8px; border-radius:10px; border:1px solid rgba(0,0,0,0.08); width:100%; }

/* tombol simpan & batal di mode edit */
.edit-actions { display:flex; gap:8px; margin-top:8px; }
.btn-add { background:linear-gradient(180deg,var(--green-mid),var(--green-dark)); color:white; border:none; padding:8px 10px; border-radius:10px; }
.btn-cancel { background:transparent; border:1px solid rgba(0,0,0,0.08); padding:8px 10px; border-radius:10px; }

/* kelas 'done' dipakai untuk menandai item yang selesai */
.done { opacity:0.95; }
</style>
