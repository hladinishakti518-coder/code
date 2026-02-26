'use client'

import { useRef, useCallback } from 'react'
import type { Timecode } from '@/types'

interface VideoPlayerProps {
  videoUrl: string
  timecodes: Timecode[]
}

export function VideoPlayer({ videoUrl, timecodes }: VideoPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)

  // Определяем тип видео: Cloudflare Stream или обычный URL
  const isCloudflareStream = videoUrl.includes('cloudflarestream.com') || videoUrl.includes('videodelivery.net')

  const seekTo = useCallback((seconds: number) => {
    if (isCloudflareStream && iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: 'seek', data: seconds }),
        '*'
      )
    }
  }, [isCloudflareStream])

  // Публикуем seekTo глобально для тайм-кодов в родительском компоненте
  if (typeof window !== 'undefined') {
    (window as Window & { videoSeekTo?: (s: number) => void }).videoSeekTo = seekTo
  }

  if (isCloudflareStream) {
    // Cloudflare Stream iframe
    const streamId = videoUrl.split('/').pop()?.split('?')[0]
    const embedUrl = `https://iframe.videodelivery.net/${streamId}`

    return (
      <div className="rounded-2xl overflow-hidden aspect-video bg-black">
        <iframe
          ref={iframeRef}
          src={`${embedUrl}?autoplay=false&controls=true`}
          className="w-full h-full"
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          title="Видео урока"
        />
      </div>
    )
  }

  // Обычный HTML5 видео (mp4, webm)
  return (
    <div className="rounded-2xl overflow-hidden aspect-video bg-black">
      <video
        controls
        className="w-full h-full"
        src={videoUrl}
        onTimeUpdate={(e) => {
          const time = (e.target as HTMLVideoElement).currentTime
          // Подсвечиваем активный тайм-код
          timecodes.forEach((tc) => {
            const el = document.querySelector(`[data-time="${tc.time_seconds}"]`)
            if (el) {
              el.classList.toggle('bg-primary/10', Math.abs(time - tc.time_seconds) < 3)
            }
          })
        }}
      />
    </div>
  )
}
