import React, { useState, useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  Circle,
  CircleMarker,
  Popup,
  useMap
} from 'react-leaflet';
import { MapPin, Compass, Layers } from 'lucide-react';
import AmenityMarkers from './AmenityMarkers';
import MapLegend from './MapLegend';
import MapError from './MapError';
import MapLoading from './MapLoading';

function MapResizer() {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 120);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
}

function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && !Number.isNaN(center[0]) && !Number.isNaN(center[1])) {
      map.setView(center, 13.5, { animate: true });
      map.invalidateSize();
    }
  }, [center, map]);
  return null;
}

export default function PropertyMap({ mapData, isLoading = false }) {
  const [activeCategory, setActiveCategory] = useState('all');

  if (isLoading) {
    return <MapLoading locality={mapData?.locality} />;
  }

  if (!mapData || !mapData.center) {
    return <MapError locality={mapData?.locality} message="Geographical coordinates could not be resolved." />;
  }

  const lat = Number(mapData.center.lat);
  const lng = Number(mapData.center.lng);

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return <MapError locality={mapData?.locality} message="Invalid latitude or longitude coordinates." />;
  }

  const centerCoords = [lat, lng];
  const radius = Number(mapData.radius) || 3000;
  const amenities = mapData.amenities || [];
  const summary = mapData.summary || {
    total: amenities.length,
    healthcare: amenities.filter((a) => a.category === 'healthcare').length,
    education: amenities.filter((a) => a.category === 'education').length,
    transportation: amenities.filter((a) => a.category === 'transportation').length,
    shopping: amenities.filter((a) => a.category === 'shopping').length,
    recreation: amenities.filter((a) => a.category === 'recreation').length
  };

  return (
    <div
      className="propgpt-map-container"
      style={{
        width: '100%',
        borderRadius: '12px',
        overflow: 'hidden',
        background: '#171717',
        border: '1px solid #292929',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Map Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          padding: '12px 16px',
          background: '#171717',
          borderBottom: '1px solid #292929'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '7px',
              background: 'rgba(255, 23, 68, 0.12)',
              border: '1px solid rgba(255, 23, 68, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FF1744'
            }}
          >
            <MapPin size={15} />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: '13.5px', fontWeight: 700, color: '#F5F5F5' }}>
              {mapData.locality}
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '11.5px', fontWeight: 400, color: '#B3B3B3', marginLeft: '6px' }}>
                Surrounding Amenities
              </span>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10.5px', color: '#777777' }}>
              {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: 500,
              color: '#FF1744',
              background: 'rgba(255, 23, 68, 0.1)',
              border: '1px solid rgba(255, 23, 68, 0.28)',
              borderRadius: '6px',
              padding: '3px 8px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Compass size={11} />
            {(radius / 1000).toFixed(0)} km radius
          </div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: 500,
              color: '#B3B3B3',
              background: '#1C1C1C',
              border: '1px solid #292929',
              borderRadius: '6px',
              padding: '3px 8px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Layers size={11} />
            {amenities.length} amenities
          </div>
        </div>
      </div>

      {/* Map Canvas */}
      <div style={{ height: '350px', width: '100%', position: 'relative' }}>
        <MapContainer
          center={centerCoords}
          zoom={13.5}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%', background: '#080808' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
            className="propgpt-osm-tiles"
          />

          <Circle
            center={centerCoords}
            radius={radius}
            pathOptions={{
              color: '#FF1744',
              weight: 1.5,
              dashArray: '5, 6',
              fillColor: '#FF1744',
              fillOpacity: 0.05
            }}
          />

          <CircleMarker
            center={centerCoords}
            radius={18}
            pathOptions={{
              color: '#FF1744',
              weight: 1,
              fillColor: '#FF1744',
              fillOpacity: 0.18
            }}
          />

          <CircleMarker
            center={centerCoords}
            radius={8.5}
            pathOptions={{
              color: '#FFFFFF',
              weight: 2,
              fillColor: '#FF1744',
              fillOpacity: 1
            }}
          >
            <Popup className="propgpt-custom-popup">
              <div style={{ fontFamily: 'var(--font-body)', color: '#F5F5F5', fontSize: '13px' }}>
                <strong style={{ color: '#FF1744' }}>{mapData.locality}</strong>
                <div style={{ fontSize: '11px', color: '#B3B3B3', marginTop: '2px' }}>
                  Locality Center &bull; {(radius / 1000).toFixed(0)} km Radius
                </div>
              </div>
            </Popup>
          </CircleMarker>

          <AmenityMarkers amenities={amenities} activeCategory={activeCategory} />
          <MapResizer />
          <MapRecenter center={centerCoords} />
        </MapContainer>
      </div>

      <MapLegend
        summary={summary}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />
    </div>
  );
}
