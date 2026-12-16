import { icon } from 'leaflet';
import type { LatLng, Marker as LeafletMarker } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';
import { useEffect } from 'react';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';

const pin = icon({
    iconUrl,
    iconRetinaUrl,
    shadowUrl,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    shadowSize: [41, 41],
});
type Props = {
    latitude: string;
    longitude: string;
    onPick: (point: string[]) => void;
};
function PickupPin({ latitude, longitude, onPick }: Props) {
    function pick({ lat, lng }: LatLng) {
        onPick([lat.toFixed(7), lng.toFixed(7)]);
    }
    const map = useMapEvents({ click: (e) => pick(e.latlng.wrap()) });
    const lat = Number(latitude),
        lng = Number(longitude);
    const valid =
        !!latitude &&
        !!longitude &&
        Math.abs(lat) <= 90 &&
        Math.abs(lng) <= 180;
    useEffect(() => {
        if (valid && !map.getBounds().contains([lat, lng])) {
            map.setView([lat, lng], Math.max(15, map.getZoom()), {
                animate: false,
            });
        } else if (valid && map.getZoom() < 8) {
            map.setView([lat, lng], 15, { animate: false });
        }
    }, [lat, lng, valid, map]);

    return valid ? (
        <Marker
            position={[lat, lng]}
            icon={pin}
            draggable
            title="Pickup point"
            eventHandlers={{
                dragend: (e) =>
                    pick((e.target as LeafletMarker).getLatLng().wrap()),
            }}
        />
    ) : null;
}
export default function OriginMap(props: Props) {
    return (
        <MapContainer
            center={[-2, 118]}
            zoom={4}
            scrollWheelZoom={false}
            className="isolate h-72 w-full rounded-2xl border"
        >
            <TileLayer
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
            <PickupPin {...props} />
        </MapContainer>
    );
}
