<template>
  <div v-if="isOpen" class="chat-overlay" @click="handleClose"></div>

  <aside class="chat-sidebar" :class="{ open: isOpen }" aria-label="Pesan">
    <div class="chat-sidebar-header">
      <div>
        <h3>{{ headerTitle }}</h3>
        <span class="chat-role-sub">
          {{ auth.isVerifiedShelter ? 'Komunikasi langsung dengan adopter & pelapor' : 'Komunikasi langsung dengan shelter' }}
        </span>
      </div>
      <button type="button" class="close-btn" aria-label="Tutup chat" @click="handleClose">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>

    <!-- Banner bila tabel migrasi chat belum dijalankan di Supabase -->
    <div v-if="migrationMissing" class="chat-notice">
      <i class="fa-solid fa-database"></i>
      <div>
        <strong>Tabel chat belum dimigrasikan</strong>
        <p>Jalankan <code>supabase/chat-migration.sql</code> di SQL Editor Supabase untuk mengaktifkan chat dua arah.</p>
      </div>
    </div>

    <p v-else-if="error" class="chat-notice chat-notice--error">
      <i class="fa-solid fa-circle-exclamation"></i> {{ error }}
    </p>

    <!-- Daftar Percakapan -->
    <div v-if="!selectedConversation" class="chat-list">
      <div v-if="loading" class="chat-empty">
        <i class="fa-solid fa-spinner fa-spin"></i>
        <p>Memuat percakapan...</p>
      </div>

      <div v-else-if="conversations.length === 0" class="chat-empty">
        <i class="fa-regular fa-comments"></i>
        <strong>Belum ada percakapan</strong>
        <p>
          {{
            auth.isVerifiedShelter
              ? 'Percakapan akan muncul saat adopter menghubungi Anda atau saat Anda klik Chat pada pengajuan/laporan.'
              : 'Klik "Hubungi Shelter" pada halaman detail kucing untuk memulai obrolan.'
          }}
        </p>
      </div>

      <button
        v-for="chat in conversations"
        :key="chat.id"
        type="button"
        class="chat-item"
        @click="selectChat(chat)"
      >
        <img v-if="chat.partnerAvatar" :src="chat.partnerAvatar" :alt="chat.partnerName" class="chat-avatar" />
        <span v-else class="am-avatar-initials chat-avatar">{{ initials(chat.partnerName) }}</span>

        <div class="chat-info">
          <div class="chat-name">{{ chat.partnerName }}</div>
          <div class="chat-preview">{{ chat.lastMessage }}</div>
        </div>

        <div class="chat-meta">
          <span class="chat-time">{{ chat.lastTime }}</span>
          <span v-if="chat.unreadCount > 0" class="unread-badge tabular-nums">
            {{ chat.unreadCount }}
          </span>
        </div>
      </button>
    </div>

    <!-- Jendela Pesan Aktif -->
    <div v-else class="chat-window">
      <div class="chat-window-header">
        <button type="button" class="chat-back-btn" aria-label="Kembali" @click="backToList">
          <i class="fa-solid fa-arrow-left"></i>
        </button>
        <img
          v-if="selectedConversation.partnerAvatar"
          :src="selectedConversation.partnerAvatar"
          :alt="selectedConversation.partnerName"
          class="chat-avatar chat-avatar--sm"
        />
        <span v-else class="am-avatar-initials chat-avatar chat-avatar--sm">
          {{ initials(selectedConversation.partnerName) }}
        </span>
        <div class="chat-window-user">
          <div class="chat-window-name">{{ selectedConversation.partnerName }}</div>
          <div class="chat-window-status">Terhubung via Supabase</div>
        </div>
      </div>

      <div class="chat-messages" ref="messagesContainer">
        <div v-if="messages.length === 0" class="chat-empty">
          <i class="fa-regular fa-paper-plane"></i>
          <p>Belum ada pesan. Kirim sapaan pertama!</p>
        </div>

        <div
          v-for="msg in messages"
          :key="msg.id_message"
          class="message"
          :class="msg.sender_id === auth.user?.id ? 'sent' : 'received'"
        >
          <div class="message-content">{{ msg.body }}</div>
          <div class="message-time">{{ formatTime(msg.created_at) }}</div>
        </div>
      </div>

      <form class="chat-input-area" @submit.prevent="handleSend">
        <input
          v-model="draft"
          type="text"
          placeholder="Ketik pesan..."
          class="chat-input"
          :disabled="sending"
        />
        <button type="submit" class="send-btn" :disabled="!draft.trim() || sending" aria-label="Kirim pesan">
          <i :class="sending ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-paper-plane'"></i>
        </button>
      </form>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed, watch, nextTick, onBeforeUnmount } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useChat } from '@/composables/useChat'

const props = defineProps({
  isOpen: Boolean,
})

const emit = defineEmits(['close'])
const auth = useAuthStore()
const {
  conversations,
  messages,
  selectedConversation,
  migrationMissing,
  loading,
  error,
  refreshConversations,
  openConversation,
  sendChatMessage,
  unsubscribe,
} = useChat()

const draft = ref('')
const sending = ref(false)
const messagesContainer = ref(null)

const headerTitle = computed(() =>
  auth.isVerifiedShelter ? 'Pesan dari Adopter' : 'Chat dengan Shelter',
)

function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return (name || 'AM').slice(0, 2).toUpperCase()
}

function formatTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

function scrollToBottom() {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

watch(
  () => props.isOpen,
  (open) => {
    if (open && auth.user) {
      void refreshConversations(auth)
    }
  },
)

watch(
  () => messages.value.length,
  () => scrollToBottom(),
)

async function selectChat(chat) {
  await openConversation(chat.id, auth.user?.id)
  scrollToBottom()
}

function backToList() {
  unsubscribe()
  void openConversation(null, null)
}

function handleClose() {
  emit('close')
}

async function handleSend() {
  if (!draft.value.trim() || sending.value) return
  sending.value = true
  try {
    await sendChatMessage(auth, draft.value)
    draft.value = ''
    scrollToBottom()
  } catch (err) {
    alert('Gagal mengirim pesan: ' + err.message)
  } finally {
    sending.value = false
  }
}

onBeforeUnmount(() => {
  unsubscribe()
})
</script>

<style scoped>
.chat-overlay {
  position: fixed;
  inset: 0;
  background: rgba(20, 23, 22, 0.38);
  z-index: 1090;
}

.chat-sidebar {
  position: fixed;
  top: 0;
  right: 0;
  width: 390px;
  max-width: 100vw;
  height: 100vh;
  background: var(--bg-surface);
  border-left: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  z-index: 1100;
  transform: translateX(100%);
  transition: transform var(--transition-base);
}

.chat-sidebar.open {
  transform: translateX(0);
}

.chat-sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  padding: 18px 20px;
  border-bottom: 1px solid var(--border-subtle);
  background: var(--bg-surface-alt);
}

.chat-sidebar-header h3 {
  font-size: 17px;
  font-weight: 800;
  color: var(--ink-primary);
}

.chat-role-sub {
  display: block;
  font-size: 12px;
  color: var(--ink-secondary);
  margin-top: 2px;
}

.close-btn,
.chat-back-btn {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  color: var(--ink-primary);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.chat-notice {
  display: flex;
  gap: 10px;
  margin: 14px 16px 0;
  padding: 12px 14px;
  border-radius: var(--radius-md);
  background: var(--accent-honey-soft);
  color: var(--accent-honey-ink);
  font-size: 12.5px;
  line-height: 1.5;
}

.chat-notice--error {
  background: var(--status-danger-bg);
  color: var(--status-danger-text);
}

.chat-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.chat-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  background: var(--bg-surface);
  text-align: left;
  cursor: pointer;
  transition: background-color var(--transition-fast), border-color var(--transition-fast);
}

.chat-item:hover {
  background: var(--bg-surface-alt);
  border-color: var(--border-strong);
}

.chat-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  font-size: 14px;
  flex-shrink: 0;
}

.chat-avatar--sm {
  width: 36px;
  height: 36px;
  font-size: 12px;
}

.chat-info {
  flex: 1;
  min-width: 0;
}

.chat-name {
  font-size: 14px;
  font-weight: 700;
  color: var(--ink-primary);
}

.chat-preview {
  font-size: 12.5px;
  color: var(--ink-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chat-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.chat-time {
  font-size: 11px;
  color: var(--ink-muted);
}

.unread-badge {
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--accent-primary);
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.chat-empty {
  padding: 44px 24px;
  text-align: center;
  color: var(--ink-muted);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
}

.chat-empty i {
  font-size: 28px;
  opacity: 0.6;
}

.chat-empty strong {
  color: var(--ink-primary);
}

.chat-window {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.chat-window-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-subtle);
}

.chat-window-user {
  min-width: 0;
}

.chat-window-name {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--ink-primary);
}

.chat-window-status {
  font-size: 11.5px;
  color: var(--accent-secondary);
  font-weight: 600;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: var(--bg-main);
}

.message {
  max-width: 80%;
  padding: 10px 14px;
  border-radius: 16px;
  font-size: 13.5px;
  line-height: 1.5;
}

.message.sent {
  align-self: flex-end;
  background: var(--accent-primary);
  color: #fff;
  border-bottom-right-radius: 4px;
}

.message.received {
  align-self: flex-start;
  background: var(--bg-surface);
  color: var(--ink-primary);
  border: 1px solid var(--border-subtle);
  border-bottom-left-radius: 4px;
}

.message-time {
  margin-top: 4px;
  font-size: 10.5px;
  opacity: 0.75;
  text-align: right;
}

.chat-input-area {
  display: flex;
  gap: 8px;
  padding: 12px 14px;
  border-top: 1px solid var(--border-subtle);
  background: var(--bg-surface);
}

.chat-input {
  flex: 1;
  padding: 10px 14px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-alt);
  color: var(--ink-primary);
  font-size: 13.5px;
}

.send-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: var(--accent-primary);
  color: #fff;
  cursor: pointer;
  flex-shrink: 0;
}

.send-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
</style>
