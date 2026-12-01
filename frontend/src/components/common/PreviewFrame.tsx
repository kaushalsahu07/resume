import React, { useEffect, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'

interface PreviewFrameProps {
  children: React.ReactNode
  className?: string
  title?: string
}

export default function PreviewFrame({
  children,
  className = 'w-full h-full border-0',
  title = 'Studio Preview Frame',
}: PreviewFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null)

  const syncStyles = useCallback((doc: Document) => {
    doc.querySelectorAll('[data-cloned-style]').forEach((n) => n.remove())
    document.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => {
      const clone = node.cloneNode(true) as HTMLElement
      clone.setAttribute('data-cloned-style', 'true')
      doc.head.appendChild(clone)
    })
  }, [])

  const setupIframe = useCallback(() => {
    const iframe = iframeRef.current
    if (!iframe) return

    const doc = iframe.contentDocument
    if (!doc || !doc.body) return

    doc.head.innerHTML = ''

    const meta = doc.createElement('meta')
    meta.name = 'viewport'
    meta.content = 'width=device-width, initial-scale=1.0'
    doc.head.appendChild(meta)

    syncStyles(doc)

    doc.documentElement.style.height = '100%'
    doc.documentElement.style.backgroundColor = 'transparent'
    doc.body.style.margin = '0'
    doc.body.style.padding = '0'
    doc.body.style.minHeight = '100%'
    doc.body.style.backgroundColor = 'transparent'
    doc.body.style.overflowX = 'hidden'

    setMountNode(doc.body)
  }, [syncStyles])

  useEffect(() => {
    setupIframe()

    const observer = new MutationObserver(() => {
      const iframe = iframeRef.current
      if (!iframe?.contentDocument?.head) return
      syncStyles(iframe.contentDocument)
    })

    observer.observe(document.head, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [setupIframe, syncStyles])

  return (
    <>
      <iframe
        ref={iframeRef}
        onLoad={setupIframe}
        srcDoc="<!DOCTYPE html><html><head></head><body style='margin:0;padding:0;background:transparent;'></body></html>"
        className={className}
        title={title}
      />
      {mountNode && createPortal(children, mountNode)}
    </>
  )
}
