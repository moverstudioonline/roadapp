"use client";

import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useState, useEffect } from "react";

const markerIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

type MapComponentProps = {
  onLocationSelect: (lat: number, lng: number) => void;
  initialPosition?: { lat: number; lng: number };
};

// Component to handle map centering when initialPosition changes
function MapCenter({ position }: { position: [number, number] | null }) {
  const map = useMap();
  
  useEffect(() => {
    if (position) {
      map.setView(position, 15);
    }
  }, [map, position]);
  
  return null;
}

export default function MapComponent({ onLocationSelect, initialPosition }: MapComponentProps) {
  const [position, setPosition] = useState<[number, number] | null>(
    initialPosition ? [initialPosition.lat, initialPosition.lng] : null
  );

  // Update position when initialPosition prop changes
  useEffect(() => {
    if (initialPosition && initialPosition.lat && initialPosition.lng) {
      const newPos: [number, number] = [initialPosition.lat, initialPosition.lng];
      setPosition(newPos);
      onLocationSelect(initialPosition.lat, initialPosition.lng);
    }
  }, [initialPosition?.lat, initialPosition?.lng]);

  function MapEvents() {
    useMapEvents({
      click(e) {
        const { lat, lng } = e.latlng;
        setPosition([lat, lng]);
        onLocationSelect(lat, lng);
      }
    });

    return position ? <Marker position={position} icon={markerIcon} /> : null;
  }

  return (
    <MapContainer
      center={initialPosition && initialPosition.lat ? [initialPosition.lat, initialPosition.lng] : [42.6977, 23.3219]}
      zoom={initialPosition && initialPosition.lat ? 15 : 13}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapCenter position={position} />
      <MapEvents />
    </MapContainer>
  );
}
