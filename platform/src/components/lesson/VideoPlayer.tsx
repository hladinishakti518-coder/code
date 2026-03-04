'use client'

import { useRef, useCallback } from 'react'
import type { Timecode } from '@/types'

interface VideoPlayerProps {
  videoUrl: string
  timecodes: Timecode[]
}

function getYouTubeId(url: string): string | null {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/)
  return match ? match[1] : null
}

export function VideoPlayer({ videoUrl, timecodes }: VideoPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)

  const isCloudflareStream = videoUrl.includes('cloudflarestream.com') || videoUrl.includes('videodelivery.net')
  const youtubeId = getYouTubeId(videoUrl)

  const seekTo = useCallback((seconds: number) => {
    if (!iframeRef.current?.contentWindow) return
    if (isCloudflareStream) {
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: 'seek', data: seconds }), '*'
      )
    } else if (youtubeId) {
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: 'seekTo', args: [seconds, true] }), '*'
      )
    }
  }, [isCloudflareStream, youtubeId])

  if (typeof window !== 'undefined') {
    (window as Window & { videoSeekTo?: (s: number) => void }).videoSeekTo = seekTo
  }

  if (youtubeId) {
    return (
      <div className="rounded-2xl overflow-hidden aspect-video bg-black">
        <iframe
          ref={iframeRef}
          src={`https://www.youtube.com/embed/${youtubeId}?enablejsapi=1&rel=0`}
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title="Видео урока"
        />
      </div>
    )
  }

  if (isCloudflareStream) {
    const streamId = videoUrl.split('/').pop()?.split('?')[0]
    return (
      <div className="rounded-2xl overflow-hidden aspect-video bg-black">
        <iframe
          ref={iframeRef}
          src={`https://iframe.videodelivery.net/${streamId}?autoplay=false&controls=true`}
          className="w-full h-full"
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          title="Видео урока"
        />
      </div>
    )
  }

  // HTML5 video (mp4, webm)
  return (
    <div className="rounded-2xl overflow-hidden aspect-video bg-black">
      <video
        controls
        className="w-full h-full"
        src={videoUrl}
        onTimeUpdate={(e) => {
          const time = (e.target as HTMLVideoElement).currentTime
          timecodes.forEach((tc) => {
            const el = document.querySelector(`[data-time="${tc.time_seconds}"]`)
            if (el) el.classList.toggle('bg-primary/10', Math.abs(time - tc.time_seconds) < 3)
          })
        }}
      />
    </div>
  )
}
