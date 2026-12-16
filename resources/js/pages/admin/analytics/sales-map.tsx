import 'leaflet/dist/leaflet.css';
import { CircleMarker, MapContainer, TileLayer, Tooltip } from 'react-leaflet';
import type { Row, Visit } from './index';
import { format } from './index';

// Public city centers only. Never plot a delivery address.
const centers: Record<string, [number, number]> = {
    Surabaya: [-7.2575, 112.7521],
    Malang: [-7.9666, 112.6326],
    Semarang: [-6.9667, 110.4167],
    Yogyakarta: [-7.7956, 110.3695],
    Bandung: [-6.9175, 107.6191],
    'Jakarta Selatan': [-6.2615, 106.8106],
    Denpasar: [-8.65, 115.2167],
    Makassar: [-5.1477, 119.4327],
    Medan: [3.5952, 98.6722],
    Jakarta: [-6.2, 106.82],
    Bogor: [-6.5971, 106.806],
    Bekasi: [-6.24, 106.99],
    Tangerang: [-6.1783, 106.6319],
    Depok: [-6.4025, 106.7942],
    Palembang: [-2.99, 104.76],
    Surakarta: [-7.57, 110.82],
    Pontianak: [-0.026, 109.34],
    Balikpapan: [-1.27, 116.83],
    Jayapura: [-2.536, 140.718],
};
export default function SalesMap({
    rows,
    metric,
    visit,
}: {
    rows: Row[];
    metric: string;
    visit: Visit;
}) {
    const peak = Math.max(...rows.map((r) => Number(r[metric])), 1);
    const mapped = rows.filter(
        (r) => centers[String(r.city).replace(/^Kota /, '')],
    );

    return (
        <>
            <MapContainer
                center={mapped.length ? undefined : [-2, 118]}
                zoom={mapped.length ? undefined : 5}
                scrollWheelZoom={false}
                className="relative z-0 h-96 rounded-2xl"
                bounds={
                    mapped.length
                        ? mapped.map(
                              (r) =>
                                  centers[String(r.city).replace(/^Kota /, '')],
                          )
                        : undefined
                }
                boundsOptions={{ padding: [42, 42], maxZoom: 8 }}
            >
                <TileLayer
                    attribution="© OpenStreetMap contributors"
                    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {mapped.map((r) => (
                    <CircleMarker
                        key={String(r.city)}
                        center={centers[String(r.city).replace(/^Kota /, '')]}
                        radius={6 + 15 * Math.sqrt(Number(r[metric]) / peak)}
                        pathOptions={{
                            color: '#fff',
                            weight: 2,
                            fillColor: '#2861f2',
                            fillOpacity: 0.74,
                        }}
                        eventHandlers={{
                            click: () => visit({ city: String(r.city) }),
                        }}
                    >
                        <Tooltip>
                            <strong>
                                {r.city} · {r.province}
                            </strong>
                            <br />
                            {r.orders} orders · {r.buyers} buyers ·{' '}
                            {format('sales', r.revenue)}
                            <br />
                            {r.product} · {r.capacity}
                            <br />
                            Avg. shipping {format('amount', r.avg_shipping)}
                        </Tooltip>
                    </CircleMarker>
                ))}
            </MapContainer>
            <p className="mt-2 text-xs text-zinc-500">
                {mapped.length} of {rows.length} cities mapped
            </p>
        </>
    );
}
