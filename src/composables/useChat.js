import { ref } from 'vue'

// Fitur chat belum memakai Supabase Realtime: data di bawah hanya demo (hilang saat refresh)
const chatList = ref([
  {
    id: 1,
    shelterName: 'Rumah Kucing BDG',
    shelterAvatar: '/image/adopsi/image.png',
    lastMessage: 'Terima kasih atas minat Anda untuk mengadopsi Mochi!',
    lastTime: '10:30',
    unreadCount: 2,
    messages: [
      { id: 1, text: 'Halo! Saya tertarik untuk mengadopsi Mochi.', sender: 'user', time: '09:00' },
      { id: 2, text: 'Halo! Terima kasih atas minat Anda. Mochi adalah kucing yang sangat ramah.', sender: 'shelter', time: '09:15' },
      { id: 3, text: 'Apakah Mochi sudah divaksin?', sender: 'user', time: '09:20' },
      { id: 4, text: 'Ya, Mochi sudah divaksin lengkap dan sehat.', sender: 'shelter', time: '09:25' },
      { id: 5, text: 'Terima kasih atas minat Anda untuk mengadopsi Mochi!', sender: 'shelter', time: '10:30' }
    ]
  },
  {
    id: 2,
    shelterName: 'Meow Shelter',
    shelterAvatar: '/image/donasi/image.png',
    lastMessage: 'Kapan Anda bisa datang untuk melihat Leo?',
    lastTime: 'Kemarin',
    unreadCount: 0,
    messages: [
      { id: 1, text: 'Halo, saya ingin tahu lebih lanjut tentang Leo.', sender: 'user', time: '14:00' },
      { id: 2, text: 'Halo! Leo adalah kucing yang sangat aktif dan suka bermain.', sender: 'shelter', time: '14:15' },
      { id: 3, text: 'Kapan Anda bisa datang untuk melihat Leo?', sender: 'shelter', time: '15:00' }
    ]
  }
])

// Global state untuk chat yang dipilih
const selectedChatId = ref(null)
const selectedShelter = ref(null)

export function useChat() {
  function setSelectedChat(chatId, shelter) {
    selectedChatId.value = chatId
    selectedShelter.value = shelter
  }
  
  function clearSelectedChat() {
    selectedChatId.value = null
    selectedShelter.value = null
  }
  
  return {
    chatList,
    selectedChatId,
    selectedShelter,
    setSelectedChat,
    clearSelectedChat
  }
}

