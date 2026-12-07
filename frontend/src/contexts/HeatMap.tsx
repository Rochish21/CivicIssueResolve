import API_BASE_URL from "@/config";
import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet.heat";
import "leaflet/dist/leaflet.css";
import { Loader2 } from "lucide-react";

type Point = {
  lat: number;
  lng: number;
  intensity?: number;
};

function HeatLayer({ points }: { points: Point[] }) {
  const map = useMap();

  useEffect(() => {
    setTimeout(() => map.invalidateSize(), 0);

    if (!points || points.length === 0) return;
    const heatPoints: [number, number, number][] = points.map((p) => [
      p.lat,
      p.lng,
      p.intensity ?? 1,
    ]);

    console.log("heatPoints used by leaflet:", heatPoints);

    const heatLayer = (L as any).heatLayer(heatPoints, {
      radius: 35,
      blur: 25,
      maxZoom: 17,
      gradient: {
        0.8: "red",
      },
    }).addTo(map);

    return () => {
      map.removeLayer(heatLayer);
    };
  }, [map, points]);

  return null;
}

export default function HeatMapSection() {
  const [loading, setLoading] = useState(false);
  const [points, setPoints] = useState<Point[]>([]);

  useEffect(() => {
    const call = async () => {
      setLoading(true);
      try {
        const res = await fetch(API_BASE_URL + "/heatMap");
        if (!res.ok) throw new Error("Failed to load");
        const data = await res.json();

        console.log("raw backend data:", data);

        const mapped: Point[] = (data || []).map((i: any) => ({
          lat: Number(i.lat),
          lng: Number(i.lng),
          intensity: 1, 
        }));

        console.log("mapped points:", mapped);

        if (mapped.length === 0) {
          setPoints([]);
        } else {
          setPoints(mapped);
        }

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    call();
  }, []);

  const center =
    points.length > 0
      ? { lat: points[0].lat, lng: points[0].lng }
      : { lat: 20.5937, lng: 78.9629 };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[400px]">
        <Loader2 className="mr-2 animate-spin" />
        <span>Loading heat map...</span>
      </div>
    );
  }

  if (!points.length) {
    return (
      <div className="flex items-center justify-center h-[400px]">
        <span>No data for heat map</span>
      </div>
    );
  }

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "900px",
        height: "400px",
        margin: "0 auto",
        borderRadius: "16px",
        overflow: "hidden",
        boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
      }}
    >
       <span className="font-bold text-xl text-foreground">Heat Map</span>
      <MapContainer
        center={center}
        zoom={14}
        style={{ width: "100%", height: "100%" }}
        scrollWheelZoom={false}
        preferCanvas={true}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <HeatLayer points={points} />
      </MapContainer>
    </div>
  );
}
