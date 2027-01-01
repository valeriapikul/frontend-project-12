import { useTranslation } from 'react-i18next'
import { useNotifications } from '../notifications.js'
import { hasLength, useForm } from '@mantine/form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { request } from '../chatApi.js'
import { cleanText } from '../profanity.js'
import { useChatStore } from '../chatStore.js'

function ChannelDialog({ action, channel, channels, onRemove }) {
  const { t } = useTranslation()
  const { notifySuccess, notifyError } = useNotifications()
  const checkLength = hasLength({ min: 3, max: 20 }, t('validation.length'))
  const dialog = useRef(null)
  const input = useRef(null)
  const confirm = useRef(null)
  const { setModal, selectChannel } = useChatStore()
  const client = useQueryClient()
  const removing = action === 'remove'
  const form = useForm({
    initialValues: { name: channel?.name ?? '' },
    validate: {
      name: (value) => {
        const name = cleanText(value.trim())
        const duplicate = channels.some(item => item.id !== channel?.id
          && item.name.toLowerCase() === name.toLowerCase())
        return checkLength(name) || (duplicate ? t('validation.unique') : null)
      },
    },
  })
  const save = useMutation({
    networkMode: 'always',
    mutationFn: (name) => {
      if (action === 'add') return request('channels', { name })
      const path = `channels/${channel.id}`
      return removing ? request(path, undefined, 'DELETE') : request(path, { name }, 'PATCH')
    },
    onError: error => notifyError(error, 'channels.error'),
    onSuccess: (result) => {
      notifySuccess(t(`channels.success.${action}`))
      if (removing) {
        onRemove(result)
      } else {
        client.setQueryData(['channels'], (list) => (
          list.some(item => item.id === result.id)
            ? list.map(item => item.id === result.id ? result : item)
            : [...list, result]
        ))
        if (action === 'add') selectChannel(result.id)
        client.invalidateQueries({ queryKey: ['channels'] })
      }
      setModal(null)
    },
  })

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    if (input.current) input.current.select()
    else confirm.current.focus()
    return () => element.close()
  }, [])

  function submit(event) {
    event.preventDefault()
    if (save.isPending) return
    if (removing) save.mutate()
    else form.onSubmit(({ name }) => save.mutate(cleanText(name.trim())), () => input.current?.focus())(event)
  }

  return (
    <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={(event) => {
      event.preventDefault()
      if (!save.isPending) setModal(null)
    }}>
      <h2 id="dialog-title">{t(`channels.${action}`)}</h2>
      <form onSubmit={submit}>
        {removing ? <p>{t('channels.confirm', { name: channel.name })}</p> : (
          <>
            <label htmlFor="channel-name">{t('channels.name')}</label>
            <input id="channel-name" ref={input} readOnly={save.isPending}
              aria-describedby="name-error" {...form.getInputProps('name', { withError: false })} />
            <span id="name-error" role="alert">{form.errors.name}</span>
          </>
        )}
        {save.isError && <p role="alert">{t('channels.error')}</p>}
        <div className="actions">
          <button className="cancel" type="button" disabled={save.isPending}
            onClick={() => setModal(null)}>{t('common.cancel')}</button>
          <button className={removing ? 'danger' : ''} disabled={save.isPending}
            ref={confirm}>{removing ? t('common.remove') : t('common.send')}</button>
        </div>
      </form>
    </dialog>
  )
}

export default function ChannelList({ channels, currentId, onRemove }) {
  const { t } = useTranslation()
  const { modal, setModal, selectChannel } = useChatStore()
  const target = channels.find(item => item.id === modal?.id)
  const active = useRef(null)

  useEffect(() => {
    active.current?.scrollIntoView({ block: 'nearest' })
  }, [currentId])

  useEffect(() => {
    if (modal?.id && !target) setModal(null)
  }, [modal, target, setModal])

  function open(event, action, id) {
    event.currentTarget.closest('details').open = false
    setModal({ action, id })
  }

  return (
    <nav aria-label={t('channels.title')}>
      <header>
        <h2>{t('channels.title')}</h2>
        <button title={t('channels.add')} onClick={() => setModal({ action: 'add' })}>+</button>
      </header>
      {channels.map(({ id, name, removable }) => (
        <div className="channel" key={id} ref={id === currentId ? active : null}>
          <button aria-label={`# ${name}`} aria-pressed={id === currentId} onClick={() => selectChannel(id)}>
            <span aria-hidden="true">#</span>{name}
          </button>
          {removable && (
            <details name="channels" onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
            }}>
              <summary role="button" aria-haspopup="menu" aria-description={name}>
                <span className="visually-hidden">{t('channels.manage')}</span>
                <span aria-hidden="true">▾</span>
              </summary>
              <div role="menu" aria-label={name}>
                <button role="menuitem" onClick={event => open(event, 'rename', id)}>
                  {t('channels.renameButton')}
                </button>
                <button role="menuitem" onClick={event => open(event, 'remove', id)}>
                  {t('common.remove')}
                </button>
              </div>
            </details>
          )}
        </div>
      ))}
      {modal && (modal.action === 'add' || target?.removable) && (
        <ChannelDialog action={modal.action} channel={target} channels={channels} onRemove={onRemove} />
      )}
    </nav>
  )
}
