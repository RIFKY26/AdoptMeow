import { supabase } from '@/lib/supabase'

/**
 * Ambil daftar percakapan untuk user aktif (adopter atau shelter terverifikasi).
 * Jika tabel chat_conversations belum dimigrasikan, kembalikan status `migrationMissing: true`
 * agar UI menampilkan pesan ramah tanpa error fatal.
 */
export async function listConversations({ isShelter, shelterId, userId }) {
  if (!userId) return { items: [], migrationMissing: false }

  let q = supabase
    .from('chat_conversations')
    .select(
      'id_conversation, id_adopter, id_shelter, id_adopsi, id_lapor, updated_at, shelter(id_shelter, nama_shelter, foto), adopter:profiles(id, nama, username, foto)',
    )
    .order('updated_at', { ascending: false })

  if (isShelter && shelterId) {
    q = q.eq('id_shelter', shelterId)
  } else {
    q = q.eq('id_adopter', userId)
  }

  const { data, error } = await q
  if (error) {
    if (/chat_conversations|does not exist|schema cache/i.test(error.message)) {
      return { items: [], migrationMissing: true }
    }
    throw error
  }

  const items = await Promise.all(
    (data ?? []).map(async (c) => {
      const [{ data: lastMsg }, { count: unread }] = await Promise.all([
        supabase
          .from('chat_messages')
          .select('body, created_at, sender_id')
          .eq('id_conversation', c.id_conversation)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from('chat_messages')
          .select('id_message', { count: 'exact', head: true })
          .eq('id_conversation', c.id_conversation)
          .eq('is_read', false)
          .neq('sender_id', userId),
      ])

      const partnerName = isShelter
        ? c.adopter?.nama || c.adopter?.username || 'Adopter'
        : c.shelter?.nama_shelter || 'Shelter'
      const partnerAvatar = isShelter ? c.adopter?.foto : c.shelter?.foto

      return {
        id: c.id_conversation,
        idAdopter: c.id_adopter,
        idShelter: c.id_shelter,
        partnerName,
        partnerAvatar: partnerAvatar && /^https?:\/\//.test(partnerAvatar) ? partnerAvatar : null,
        lastMessage: lastMsg?.body || 'Mulai percakapan...',
        lastTime: lastMsg?.created_at
          ? new Date(lastMsg.created_at).toLocaleTimeString('id-ID', {
              hour: '2-digit',
              minute: '2-digit',
            })
          : '',
        unreadCount: unread || 0,
      }
    }),
  )

  return { items, migrationMissing: false }
}

export async function getMessages(conversationId) {
  const { data, error } = await supabase
    .from('chat_messages')
    .select('id_message, id_conversation, sender_id, body, is_read, created_at')
    .eq('id_conversation', conversationId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function sendMessage(conversationId, senderId, body) {
  const { data, error } = await supabase
    .from('chat_messages')
    .insert({ id_conversation: conversationId, sender_id: senderId, body: body.trim() })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function markConversationRead(conversationId, userId) {
  await supabase
    .from('chat_messages')
    .update({ is_read: true })
    .eq('id_conversation', conversationId)
    .eq('is_read', false)
    .neq('sender_id', userId)
}

export async function getOrCreateConversation({ idAdopter, idShelter, idAdopsi = null, idLapor = null }) {
  const { data: existing, error: selErr } = await supabase
    .from('chat_conversations')
    .select('id_conversation')
    .match({ id_adopter: idAdopter, id_shelter: idShelter })
    .maybeSingle()

  if (selErr) throw selErr
  if (existing) return existing.id_conversation

  const { data: created, error: insErr } = await supabase
    .from('chat_conversations')
    .insert({
      id_adopter: idAdopter,
      id_shelter: idShelter,
      id_adopsi: idAdopsi,
      id_lapor: idLapor,
    })
    .select('id_conversation')
    .single()

  if (insErr) throw insErr
  return created.id_conversation
}
