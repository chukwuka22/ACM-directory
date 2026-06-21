"use client";

import { useEffect, useRef } from "react";
import { Member } from "@/types/member";
import { getInitials } from "@/lib/utils";

interface MapViewProps {
  members: Member[];
  selectedMemberId: string | null;
  onMarkerClick: (member: Member) => void;
}

export default function MapView({
  members,
  selectedMemberId,
  onMarkerClick,
}: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstanceRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersRef = useRef<any[]>([]);

  // ── Initialize Map ─────────────────────────────────────────────────────────
 useEffect(() => {
    if (!mapRef.current) return
    
    // If map is already initialized on this container, destroy it first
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
        center: [9.082, 8.6753],
        zoom: 6,
      })

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map)

      mapInstanceRef.current = map
    }

    initMap()

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])
  // ── Update Markers ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const updateMarkers = async () => {
      const L = (await import("leaflet")).default;

      // Remove all existing markers
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];

      // Add a marker for each member
      members.forEach((member) => {
        const icon = L.divIcon({
          html: `
            <div style="
              width: 36px;
              height: 36px;
              border-radius: 50%;
              background-color: ${selectedMemberId === member.id ? "#16a34a" : "#22c55e"};
              border: 3px solid white;
              box-shadow: 0 2px 8px rgba(0,0,0,0.3);
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 11px;
              font-weight: 700;
              color: white;
              cursor: pointer;
            ">
              ${getInitials(`${member.firstName} ${member.lastName}`)}
            </div>
          `,
          className: "",
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        });

        const marker = L.marker([member.lat, member.lng], { icon })
          .addTo(mapInstanceRef.current)
          .bindPopup(
            `
            <div style="min-width: 150px;">
              <strong>${member.firstName} ${member.lastName}</strong><br/>
              <span style="color: #6b7280; font-size: 12px;">${member.role} · ${member.department}</span><br/>
              <span style="color: #6b7280; font-size: 12px;">📞 ${member.phoneNumber}</span>
            </div>
          `,
          )
          .on("click", () => onMarkerClick(member));

        markersRef.current.push(marker);
      });
    };

    updateMarkers();
  }, [members, selectedMemberId, onMarkerClick]);

  // ── Pan to Selected Member ─────────────────────────────────────────────────
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedMemberId) return;

    const selectedMember = members.find((m) => m.id === selectedMemberId);
    if (selectedMember) {
      mapInstanceRef.current.flyTo(
        [selectedMember.lat, selectedMember.lng],
        14,
        { duration: 1.5 },
      );
    }
  }, [selectedMemberId, members]);

  return (
    <div
      ref={mapRef}
      className="w-full h-full rounded-xl"
      style={{ minHeight: "500px" }}
    />
  );
}
