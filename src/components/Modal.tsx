import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

type Props = {
  title: string
  close: () => void
  children: ReactNode
  large?: boolean
}

export function Modal({ title, close, children, large }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  useLayoutEffect(() => {
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog className={large ? 'large' : ''} ref={dialog} aria-labelledby={id}
      onCancel={close} onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div className="dialog-body">
        <div className="dialog-header">
          <h2 id={id}>{title}</h2>
          <button className="icon-btn" onClick={close} aria-label="Đóng"><X size={21}/></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
