import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default leaflet markers
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

interface SiteMapProps {
  events: any[];
  dronePatrols: any[];
  selectedEvent: any | null;
  onSelectEvent: (event: any) => void;
}

const SiteMap: React.FC<SiteMapProps> = ({ events, dronePatrols, selectedEvent, onSelectEvent }) => {
  const center: [number, number] = [12.9716, 77.5946];

  const getMarkerIcon = (type: string, severity: string) => {
    let color = '#3b82f6'; // Blue
    if (severity === 'HIGH') color = '#f43f5e'; // Rose
    if (severity === 'MEDIUM') color = '#f59e0b'; // Amber

    return L.divIcon({
      className: 'custom-marker',
      html: `<div style="background-color: ${color}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px ${color};"></div>`,
      iconSize: [12, 12]
    });
  };

  return (
    <div className="h-full w-full rounded-xl overflow-hidden border border-border">
      <MapContainer center={center} zoom={18} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        {/* Render Events */}
        {events.map((event) => (
          <Marker 
            key={event.eventId} 
            position={[event.location.lat, event.location.lng]}
            icon={getMarkerIcon(event.type, event.severity)}
            eventHandlers={{
                click: () => onSelectEvent(event)
            }}
          >
            <Popup className="dark">
              <div className="text-zinc-900 font-sans">
                <div className="font-bold">{event.type}</div>
                <div className="text-xs opacity-70">{event.zone}</div>
                <div className="mt-1 text-[10px]">{new Date(event.timestamp).toLocaleTimeString()}</div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Render Drone Paths */}
        {dronePatrols.map((patrol) => (
            patrol.pathCoordinates && (
                <Polyline 
                    key={patrol.patrolId}
                    positions={patrol.pathCoordinates}
                    color="#10b981"
                    weight={2}
                    dashArray="5, 10"
                    opacity={0.6}
                />
            )
        ))}

        {/* Highlight selected event */}
        {selectedEvent && (
            <Circle 
                center={[selectedEvent.location.lat, selectedEvent.location.lng]}
                radius={20}
                pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.1 }}
            />
        )}
      </MapContainer>
    </div>
  );
};

export default SiteMap;
