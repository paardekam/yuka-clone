import { useEffect, useRef, useState } from 'react'
import { BrowserMultiFormatReader } from '@zxing/browser'
import { BarcodeFormat, DecodeHintType } from '@zxing/library'

const hints = new Map<DecodeHintType, unknown>([
  [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E]],
])

type Torch = { available: boolean; on: boolean; toggle: () => void }

// Start de camera en roept onCode aan zodra een streepjescode wordt gelezen.
// De camera werkt alleen op https of localhost; dat is een regel van de browser.
export function useScanner(active: boolean, onCode: (code: string) => void) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const onCodeRef = useRef(onCode)
  const switchRef = useRef<((on: boolean) => Promise<void>) | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [torchAvailable, setTorchAvailable] = useState(false)
  const [torchOn, setTorchOn] = useState(false)
  const [facing, setFacing] = useState<'environment' | 'user'>('environment')
  const [canFlip, setCanFlip] = useState(false)
  const [mirrored, setMirrored] = useState(false)

  useEffect(() => {
    onCodeRef.current = onCode
  })

  useEffect(() => {
    if (!active) return
    const video = videoRef.current
    if (!video) return
    let stopped = false
    let stop: (() => void) | undefined
    setError(null)
    setTorchOn(false)

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera niet beschikbaar. Open de app via https of localhost.')
      return
    }

    // We beheren de stream zelf. Een oude (afgebroken) start mag nooit video.srcObject van de
    // nieuwe start leegmaken, anders verdwijnt het beeld na één frame (React StrictMode start dubbel).
    const run = async () => {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing } })
      if (stopped) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      video.srcObject = stream
      await video.play().catch(() => undefined)
      const controls = await new BrowserMultiFormatReader(hints as Map<DecodeHintType, never>).decodeFromStream(
        stream,
        video,
        (result) => {
          if (!stopped && result) onCodeRef.current(result.getText())
        },
      )
      if (stopped) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      stop = () => {
        controls.stop()
        stream.getTracks().forEach((t) => t.stop())
      }
      // Voorste camera en laptop-webcams tonen een gespiegeld beeld (zoals een selfie); de achtercamera niet.
      setMirrored(stream.getVideoTracks()[0]?.getSettings().facingMode !== 'environment')
      const sw = controls.switchTorch
      switchRef.current = sw ? (on) => sw.call(controls, on) : null
      setTorchAvailable(Boolean(sw))
      navigator.mediaDevices
        .enumerateDevices()
        .then((d) => setCanFlip(d.filter((x) => x.kind === 'videoinput').length > 1))
        .catch(() => undefined)
    }

    run().catch((e: unknown) => {
      if (stopped) return
      const name = e instanceof Error ? e.name : ''
      setError(
        name === 'NotAllowedError'
          ? 'Geen toegang tot de camera. Geef toestemming in je browser, of typ de code.'
          : 'De camera kon niet starten. Je kunt de code ook typen.',
      )
    })

    return () => {
      stopped = true
      stop?.()
      switchRef.current = null
      setTorchAvailable(false)
    }
  }, [active, facing])

  const torch: Torch = {
    available: torchAvailable,
    on: torchOn,
    toggle: () => {
      const next = !torchOn
      switchRef.current?.(next).then(() => setTorchOn(next)).catch(() => undefined)
    },
  }

  const flip = () => setFacing((f) => (f === 'environment' ? 'user' : 'environment'))

  return { videoRef, error, torch, canFlip, flip, facing, mirrored }
}
