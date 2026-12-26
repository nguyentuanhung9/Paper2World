import { useEffect, useRef, useState } from 'react'
import { Aperture, ImagePlus } from 'lucide-react'

type Props = { capture: (image: Blob) => void; browse: () => void }
function message(error: unknown) {
  switch (error instanceof DOMException && error.name) {
    case 'NotAllowedError':
      return 'Chưa có quyền camera. Hãy cho phép camera trong trình duyệt hoặc chọn ảnh có sẵn.'
    case 'NotFoundError':
      return 'Không tìm thấy camera trên thiết bị.'
    case 'NotReadableError':
      return 'Camera đang bận. Hãy đóng ứng dụng khác dùng camera rồi thử lại.'
    default:
      return 'Không mở được camera. Bạn vẫn có thể chọn ảnh có sẵn.'
  }
}
export function Camera({ capture, browse }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const [ready, setReady] = useState(false)
  const [failure, setFailure] = useState('')
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const preview = video.current!
    let stream: MediaStream | undefined
    let closed = false
    function stop() {
      closed = true
      stream?.getTracks().forEach((track) => track.stop())
      preview.srcObject = null
    }
    async function open() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setFailure(
          'Hãy dùng HTTPS hoặc localhost để mở camera trực tiếp. Bạn cũng có thể chọn ảnh bên dưới.',
        )
        return
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } },
        })
        if (closed) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        preview.srcObject = stream
        stream.getVideoTracks()[0].onended = () => {
          if (!closed) {
            setFailure('Camera đã ngắt kết nối.')
            setReady(false)
          }
        }
        await preview.play()
      } catch (error) {
        if (!closed) {
          setFailure(message(error))
          stop()
        }
      }
    }
    const timer = window.setTimeout(open, 0)
    const hide = () => {
      if (document.hidden) {
        stop()
        setReady(false)
        setFailure('Camera đã tắt khi bạn rời trang.')
      }
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', stop)
    return () => {
      clearTimeout(timer)
      stop()
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', stop)
    }
  }, [retry])
  function shoot() {
    const player = video.current
    if (!player?.videoWidth || !player.videoHeight) return
    setReady(false)
    const canvas = document.createElement('canvas')
    canvas.width = player.videoWidth
    canvas.height = player.videoHeight
    canvas.getContext('2d')!.drawImage(player, 0, 0)
    canvas.toBlob(
      (blob) => {
        if (!video.current) return
        if (blob) capture(blob)
        else setFailure('Không chụp được khung hình. Hãy thử lại.')
      },
      'image/jpeg',
      0.96,
    )
  }
  return (
    <div className="camera">
      <div className="finder">
        <video
          aria-label="Xem trước camera"
          playsInline
          muted
          ref={video}
          onPlaying={() => setReady(true)}
          hidden={!!failure}
        />
        {failure ? (
          <p role="alert">{failure}</p>
        ) : ready ? (
          <div aria-hidden className="corners" />
        ) : (
          <p role="status">Đang mở camera…</p>
        )}
      </div>
      <p>Đặt tờ giấy trong khung, giữ máy song song với mặt giấy. Ảnh chỉ được xử lý trên thiết bị.</p>
      <input
        type="file"
        hidden
        accept="image/*"
        capture="environment"
        ref={file}
        onChange={(e) => {
          const f = e.currentTarget.files?.[0]
          if (f) capture(f)
        }}
      />
      <div className="cam-actions">
        <button className="secondary" onClick={browse}>
          <ImagePlus size={17} />
          Chọn ảnh
        </button>
        {failure ? (
          <>
            <button
              className="secondary"
              onClick={() => {
                setFailure('')
                setReady(false)
                setRetry((n) => n + 1)
              }}
            >
              Thử lại
            </button>
            <button className="primary" onClick={() => file.current?.click()}>
              Camera thiết bị
            </button>
          </>
        ) : (
          <button className="primary" disabled={!ready} onClick={shoot}>
            <Aperture size={19} />
            Chụp
          </button>
        )}
      </div>
    </div>
  )
}
