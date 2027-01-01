import { useTranslation } from 'react-i18next'
import { useNotifications } from '../notifications.js'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState } from 'react'
import { request } from '../chatApi.js'
import { cleanText } from '../profanity.js'
import { useChatStore } from '../chatStore.js'
import ChannelList from '../components/ChannelList.jsx'

function appendMessage(messages, message) {
  return messages.some(item => item.id === message.id) ? messages : [...messages, message]
}

function Composer({ channelId, onMessage }) {
  const { t } = useTranslation()
  const { notifyError } = useNotifications()
  const [draft, setDraft] = useState('')
  const send = useMutation({
    networkMode: 'always',
    mutationFn: body => request('messages', {
      body: cleanText(body), channelId, username: localStorage.getItem('username'),
    }),
    onError: error => notifyError(error, 'chat.sendError'),
    onSuccess: (message) => {
      setDraft('')
      onMessage(message)
    },
  })

  function submit(event) {
    event.preventDefault()
    if (draft.trim() && !send.isPending) send.mutate(draft.trim())
  }

  return (
    <footer>
      {send.isError && <p role="alert">{t('chat.sendError')}</p>}
      <form onSubmit={submit}>
        <input autoFocus aria-label={t('chat.newMessage')} placeholder={t('chat.placeholder')}
          value={draft} onChange={event => {
            if (send.isError) send.reset()
            setDraft(event.target.value)
          }} readOnly={send.isPending} />
        <button disabled={!draft.trim() || send.isPending}>
          {send.isPending ? t('chat.sending') : t('common.send')}
        </button>
      </form>
    </footer>
  )
}

export default function Chat({ socket }) {
  const { t } = useTranslation()
  const { notifyError } = useNotifications()
  const [connected, setConnected] = useState(socket.connected)
  const incoming = useRef(null)
  const channels = useQuery({
    queryKey: ['channels'],
    queryFn: () => request('channels'),
    refetchInterval: connected ? false : 5000,
  })
  const messages = useQuery({
    queryKey: ['messages'],
    refetchInterval: connected ? false : 5000,
    queryFn: async () => {
      // Keep events received while the server was preparing the history.
      const buffer = []
      incoming.current = buffer
      try {
        const history = await request('messages')
        return buffer.reduce(appendMessage, history)
      } finally {
        if (incoming.current === buffer) incoming.current = null
      }
    },
  })
  const { currentChannelId, selectChannel } = useChatStore()
  const client = useQueryClient()
  const receive = useCallback((message) => {
    incoming.current?.push(message)
    client.setQueryData(['messages'], history => history && appendMessage(history, message))
  }, [client])
  const log = useRef(null)
  const current = channels.data?.find(channel => channel.id === currentChannelId)
    ?? channels.data?.find(channel => channel.name.toLowerCase() === 'general')
    ?? channels.data?.[0]
  const visible = messages.data?.filter(message => message.channelId === current?.id) ?? []

  useEffect(() => {
    if (current && current.id !== currentChannelId) selectChannel(current.id)
  }, [current, currentChannelId, selectChannel])

  const removeChannel = useCallback(({ id }) => {
    client.setQueryData(['channels'], list => list?.filter(channel => channel.id !== id))
    client.setQueryData(['messages'], list => list?.filter(message => message.channelId !== id))
    client.invalidateQueries({ queryKey: ['channels'] })
  }, [client])

  useEffect(() => {
    const refreshChannels = () => client.invalidateQueries({ queryKey: ['channels'] })
    const refresh = () => {
      setConnected(true)
      refreshChannels()
      client.invalidateQueries({ queryKey: ['messages'] })
    }
    const disconnect = () => {
      setConnected(false)
      notifyError(null, 'common.networkError')
    }
    socket.on('newMessage', receive)
    socket.on('newChannel', refreshChannels)
    socket.on('renameChannel', refreshChannels)
    socket.on('removeChannel', removeChannel)
    socket.on('connect', refresh)
    socket.on('disconnect', disconnect)
    return () => {
      socket.off('newMessage', receive)
      socket.off('newChannel', refreshChannels)
      socket.off('renameChannel', refreshChannels)
      socket.off('removeChannel', removeChannel)
      socket.off('connect', refresh)
      socket.off('disconnect', disconnect)
    }
  }, [client, socket, receive, removeChannel, notifyError])

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [current?.id, visible.length])

  if (channels.isLoadingError || messages.isLoadingError) {
    return (
      <main>
        <p role="alert">{t('chat.loadError')}</p>
        <button onClick={() => { channels.refetch(); messages.refetch() }}>{t('common.retry')}</button>
      </main>
    )
  }
  if (channels.isPending || messages.isPending) {
    return <p role="status">{channels.isPaused || messages.isPaused ? t('chat.waiting') : t('chat.loading')}</p>
  }
  if (!current) return <p>{t('chat.noChannels')}</p>

  return (
    <main className="chat">
      <ChannelList channels={channels.data} currentId={current.id} onRemove={removeChannel} />
      <section>
        <h2># {current.name}</h2>
        <div role="log" ref={log}>
          {!visible.length && <p>{t('chat.empty')}</p>}
          {visible.map(({ id, username, body }) => (
            <p key={id}><strong>{username}</strong> {body}</p>
          ))}
        </div>
        {!connected && <p role="status">{t('chat.reconnecting')}</p>}
        <Composer key={current.id} channelId={current.id} onMessage={receive} />
      </section>
    </main>
  )
}
