import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { request } from './chatApi.js'
import { useChatStore } from './chatStore.js'

function Composer({ channelId }) {
  const [draft, setDraft] = useState('')
  const client = useQueryClient()
  const send = useMutation({
    mutationFn: body => request('messages', {
      body, channelId, username: localStorage.getItem('username'),
    }),
    onSuccess: () => {
      setDraft('')
      client.invalidateQueries({ queryKey: ['messages'] })
    },
  })

  function submit(event) {
    event.preventDefault()
    if (draft.trim() && !send.isPending) send.mutate(draft.trim())
  }

  return (
    <footer>
      {send.isError && <p role="alert">Не удалось отправить сообщение. Попробуйте ещё раз.</p>}
      <form onSubmit={submit}>
        <input aria-label="Новое сообщение" placeholder="Напишите сообщение…"
          value={draft} onChange={event => setDraft(event.target.value)} readOnly={send.isPending} />
        <button disabled={!draft.trim() || send.isPending}>Отправить</button>
      </form>
    </footer>
  )
}

export default function Chat({ socket }) {
  const channels = useQuery({ queryKey: ['channels'], queryFn: () => request('channels') })
  const messages = useQuery({ queryKey: ['messages'], queryFn: () => request('messages') })
  const { currentChannelId, selectChannel } = useChatStore()
  const client = useQueryClient()
  const log = useRef(null)
  const current = channels.data?.find(channel => channel.id === currentChannelId) ?? channels.data?.[0]
  const visible = messages.data?.filter(message => message.channelId === current?.id) ?? []

  useEffect(() => {
    if (current && current.id !== currentChannelId) selectChannel(current.id)
  }, [current, currentChannelId, selectChannel])

  useEffect(() => {
    const refresh = () => client.invalidateQueries({ queryKey: ['messages'] })
    socket.on('newMessage', refresh)
    socket.on('connect', refresh)
    return () => {
      socket.off('newMessage', refresh)
      socket.off('connect', refresh)
    }
  }, [client, socket])

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [current?.id, visible.length])

  if (channels.isLoadingError || messages.isLoadingError) {
    return (
      <main>
        <p role="alert">Не удалось загрузить чат.</p>
        <button onClick={() => { channels.refetch(); messages.refetch() }}>Повторить</button>
      </main>
    )
  }
  if (channels.isPending || messages.isPending) return <p role="status">Загрузка чата…</p>
  if (!current) return <p>Пока нет каналов</p>

  return (
    <main className="chat">
      <nav aria-label="Каналы">
        <h2>Каналы</h2>
        {channels.data.map(({ id, name }) => (
          <button key={id} aria-pressed={id === current.id} onClick={() => selectChannel(id)}>
            # {name}
          </button>
        ))}
      </nav>
      <section>
        <h2># {current.name}</h2>
        <div role="log" ref={log}>
          {!visible.length && <p>В этом канале пока нет сообщений.</p>}
          {visible.map(({ id, username, body }) => (
            <p key={id}><strong>{username}</strong> {body}</p>
          ))}
        </div>
        <Composer key={current.id} channelId={current.id} />
      </section>
    </main>
  )
}
