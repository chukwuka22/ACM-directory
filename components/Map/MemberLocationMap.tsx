"use client"

import { useEffect, useRef } from "react"

interface MemberLocationMapProps {
  lat: number
  lng: number
  name: string
}

export default function MemberLocationMap({ lat, lng, name }: MemberLocationMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstanceRef = useRef<any>(null)

  useEffect(() => {
    if (!mapRef.current) return

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((mapRef.current as any)._leaflet_id) {
      mapInstanceRef.current?.remove()
      mapInstanceRef.current = null
    }

    if (mapInstanceRef.current) return

    const initMap = async () => {
      const L = (await import("leaflet")).default
      await import("leaflet/dist/leaflet.css")

      await new Promise((resolve) => setTimeout(resolve, 100))

      if (!mapRef.current) return

      const map = L.map(mapRef.current, {
        center: [lat, lng],
        zoom: 14,
      })

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map)

      const icon = L.divIcon({
        html: `
          <div style="
            width: 36px;
            height: 36px;
            border-radius: 50%;
            background-color: #22c55e;
            border: 3px solid white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 16px;
          ">
            📍
          </div>
        `,
        className: "",
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      })

      L.marker([lat, lng], { icon })
        .addTo(map)
        .bindPopup(`<strong>${name}</strong>`)
        .openPopup()

      mapInstanceRef.current = map
    }

    initMap()

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [lat, lng, name])

  return <div ref={mapRef} className="w-full h-full" />
}