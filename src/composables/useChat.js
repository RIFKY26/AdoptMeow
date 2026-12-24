import { ref, computed } from 'vue'
import * as chatService from '@/services/chatService'
import { supabase } from '@/lib/supabase'

// Shared reactive state (tanpa data dummy hardcoded)
const conversations = ref([])
const messages = ref([])
const selectedConversationId = ref(null)
const isDrawerOpen = ref(false)
const migrationMissing = ref(false)
const loading = ref(false)
const error = ref('')
let channel = null

export function useChat() {
  const totalUnread = computed(() =>
    conversations.value.reduce((sum, c) => sum + Number(c.unreadCount || 0), 0),
  )

  const selectedConversation = computed(
    () => conversations.value.find((c) => c.id === selectedConversationId.value) ?? null,
  )

  async function refreshConversations(auth) {
    if (!auth?.user) {
      conversations.value = []
      return
    }
    loading.value = true
    error.value = ''
    try {
      const res = await chatService.listConversations({
        isShelter: auth.isVerifiedShelter,
        shelterId: auth.shelterInfo?.id_shelter ?? null,
        userId: auth.user.id,
      })
      migrationMissing.value = res.migrationMissing
      conversations.value = res.items
    } catch (err) {
      error.value = err.message || 'Gagal memuat percakapan.'
    } finally {
      loading.value = false
    }
  }

  async function openConversation(conversationId, userId) {
    selectedConversationId.value = conversationId
    if (!conversationId) {
      messages.value = []
      return
    }
    try {
      messages.value = await chatService.getMessages(conversationId)
      if (userId) {
        await chatService.markConversationRead(conversationId, userId)
        const target = conversations.value.find((c) => c.id === conversationId)
        if (target) target.unreadCount = 0
      }
      subscribeMessages(conversationId)
    } catch (err) {
      error.value = err.message || 'Gagal memuat pesan.'
    }
  }

  async function startConversationWith({ auth, idAdopter, idShelter, idAdopsi = null, idLapor = null }) {
    if (!auth?.user) return
    isDrawerOpen.value = true
    try {
      const convId = await chatService.getOrCreateConversation({
        idAdopter,
        idShelter,
        idAdopsi,
        idLapor,
      })
      await refreshConversations(auth)
      await openConversation(convId, auth.user.id)
    } catch (err) {
      if (/chat_conversations|does not exist|schema cache/i.test(err.message)) {
        migrationMissing.value = true
      } else {
        error.value = err.message || 'Gagal memulai percakapan.'
      }
    }
  }

  async function sendChatMessage(auth, body) {
    const trimmed = body.trim()
    if (!trimmed || !selectedConversationId.value || !auth?.user) return
    const msg = await chatService.sendMessage(selectedConversationId.value, auth.user.id, trimmed)
    if (!messages.value.some((m) => m.id_message === msg.id_message)) {
      messages.value.push(msg)
    }
    const target = conversations.value.find((c) => c.id === selectedConversationId.value)
    if (target) {
      target.lastMessage = msg.body
      target.lastTime = new Date(msg.created_at).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      })
    }
  }

  function subscribeMessages(conversationId) {
    if (channel) {
      supabase.removeChannel(channel)
      channel = null
    }
    channel = supabase
      .channel(`chat:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `id_conversation=eq.${conversationId}`,
        },
        (payload) => {
          const msg = payload.new
          if (!messages.value.some((m) => m.id_message === msg.id_message)) {
            messages.value.push(msg)
          }
        },
      )
      .subscribe()
  }

  function unsubscribe() {
    if (channel) {
      supabase.removeChannel(channel)
      channel = null
    }
  }

  function openDrawer() {
    isDrawerOpen.value = true
  }

  function closeDrawer() {
    isDrawerOpen.value = false
    selectedConversationId.value = null
    unsubscribe()
  }

  return {
    conversations,
    messages,
    selectedConversationId,
    selectedConversation,
    isDrawerOpen,
    migrationMissing,
    loading,
    error,
    totalUnread,
    refreshConversations,
    openConversation,
    startConversationWith,
    sendChatMessage,
    openDrawer,
    closeDrawer,
    unsubscribe,
  }
}
