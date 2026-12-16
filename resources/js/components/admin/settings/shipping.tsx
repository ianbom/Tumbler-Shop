import { useEffect, useRef, useState } from 'react';
import { areas } from '@/routes/admin/settings';
import { Row } from './fields';
import type MapComponent from './origin-map';

type Area = {
    origin_province: string;
    origin_city: string;
    origin_district: string;
    latitude: string | number | null;
    longitude: string | number | null;
};
type Props = {
    values: Record<string, string | null>;
    errors: Record<string, string>;
    setLookingUp: (pending: boolean) => void;
};

export default function Shipping({ values, errors, setLookingUp }: Props) {
    const [OriginMap, setMap] = useState<typeof MapComponent | null>(null);
    const [mapError, setMapError] = useState(false);
    useEffect(() => {
        import('./origin-map')
            .then(({ default: Map }) => setMap(() => Map))
            .catch(() => setMapError(true));
    }, []);
    const [postal, setPostal] = useState(values.store_postal_code ?? '');
    const [address, setAddress] = useState({
        origin_province: values.origin_province ?? '',
        origin_city: values.origin_city ?? '',
        origin_district: values.origin_district ?? '',
    });
    const [point, setPoint] = useState([
        values.store_latitude ?? '',
        values.store_longitude ?? '',
    ]);
    const [matches, setMatches] = useState<Area[]>([]);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const request = useRef<AbortController | null>(null);
    useEffect(
        () => () => {
            request.current?.abort();
            setLookingUp(false);
        },
        [setLookingUp],
    );

    function choose(area: Area) {
        const {
            origin_province,
            origin_city,
            origin_district,
            latitude,
            longitude,
        } = area;
        setAddress({ origin_province, origin_city, origin_district });

        if (latitude != null && longitude != null) {
            setPoint([String(latitude), String(longitude)]);
        }
    }

    async function lookup(code: string) {
        request.current?.abort();
        const controller = new AbortController();
        request.current = controller;
        setLoading(true);
        setLookingUp(true);
        setMessage('Looking up postal code…');

        try {
            const response = await fetch(
                areas.url({ query: { postal_code: code } }),
                {
                    signal: controller.signal,
                    headers: { Accept: 'application/json' },
                },
            );

            if (!response.ok) {
                throw new Error();
            }

            const result: Area[] = (await response.json()).areas;

            if (controller.signal.aborted) {
                return;
            }

            setMatches(result);

            if (!result.length) {
                setMessage(
                    'No matching area. Check the postal code or enter the address manually.',
                );

                return;
            }

            const first = result[0];

            if (result.length === 1) {
                choose(first);
                setMessage('Area found. Confirm the pickup point on the map.');
            } else {
                setAddress({
                    origin_province: result.every(
                        (a) => a.origin_province === first.origin_province,
                    )
                        ? first.origin_province
                        : '',
                    origin_city: result.every(
                        (a) => a.origin_city === first.origin_city,
                    )
                        ? first.origin_city
                        : '',
                    origin_district: '',
                });
                setMessage('Select the correct area for this postal code.');
            }
        } catch {
            if (!controller.signal.aborted) {
                setMessage(
                    'Biteship is unavailable. Retry or enter the address manually.',
                );
            }
        } finally {
            if (!controller.signal.aborted) {
                setLoading(false);
                setLookingUp(false);
            }
        }
    }

    return (
        <>
            <Row
                label="Store Postal Code"
                id="store_postal_code"
                error={errors.store_postal_code}
            >
                <div className="flex gap-2">
                    <input
                        className="ka-input w-full"
                        id="store_postal_code"
                        name="store_postal_code"
                        autoComplete="postal-code"
                        inputMode="numeric"
                        pattern="[0-9]{5}"
                        maxLength={5}
                        value={postal}
                        required
                        onChange={(e) => {
                            const code = e.target.value.replace(/\D/g, '');

                            if (code === postal) {
                                return;
                            }

                            request.current?.abort();
                            setLoading(false);
                            setLookingUp(false);
                            setPostal(code);
                            setMatches([]);
                            setMessage('');
                            setAddress({
                                origin_province: '',
                                origin_city: '',
                                origin_district: '',
                            });
                            setPoint(['', '']);

                            if (code.length === 5) {
                                void lookup(code);
                            }
                        }}
                    />
                    <button
                        className="ka-btn"
                        type="button"
                        disabled={loading || postal.length !== 5}
                        onClick={() => void lookup(postal)}
                    >
                        Find area
                    </button>
                </div>
                <p role="status" className="mt-1 text-xs text-muted-foreground">
                    {message}
                </p>
                {matches.length > 1 && (
                    <select
                        className="ka-input mt-2 w-full"
                        aria-label="Biteship area"
                        defaultValue=""
                        onChange={(e) => {
                            choose(matches[Number(e.target.value)]);
                            setMessage('Confirm the pickup point on the map.');
                        }}
                    >
                        <option value="" disabled>
                            Select an area
                        </option>
                        {matches.map((a, i) => (
                            <option key={i} value={i}>
                                {[
                                    a.origin_district,
                                    a.origin_city,
                                    a.origin_province,
                                ]
                                    .filter(Boolean)
                                    .join(', ')}
                            </option>
                        ))}
                    </select>
                )}
            </Row>
            {(
                [
                    ['origin_province', 'Origin Province'],
                    ['origin_city', 'Origin City'],
                    ['origin_district', 'Origin District'],
                ] as const
            ).map(([key, label]) => (
                <Row key={key} label={label} id={key} error={errors[key]}>
                    <input
                        className="ka-input w-full"
                        id={key}
                        name={key}
                        required={key !== 'origin_district'}
                        readOnly={loading}
                        value={address[key]}
                        onChange={(e) =>
                            setAddress({ ...address, [key]: e.target.value })
                        }
                    />
                </Row>
            ))}
            <Row label="Pickup Point">
                {OriginMap ? (
                    <OriginMap
                        latitude={point[0]}
                        longitude={point[1]}
                        onPick={setPoint}
                    />
                ) : (
                    <p>
                        {mapError
                            ? 'Map unavailable. Enter coordinates manually.'
                            : 'Loading map…'}
                    </p>
                )}
                <p className="mt-2 text-xs text-muted-foreground">
                    Click the map, drag the pin or enter coordinates below.
                </p>
            </Row>
            {['store_latitude', 'store_longitude'].map((key, i) => (
                <Row
                    key={key}
                    label={i ? 'Store Longitude' : 'Store Latitude'}
                    id={key}
                    error={errors[key]}
                >
                    <input
                        className="ka-input w-full"
                        type="number"
                        required
                        min={i ? -180 : -90}
                        max={i ? 180 : 90}
                        step="any"
                        id={key}
                        name={key}
                        value={point[i]}
                        onChange={(e) =>
                            setPoint(
                                i
                                    ? [point[0], e.target.value]
                                    : [e.target.value, point[1]],
                            )
                        }
                    />
                </Row>
            ))}
        </>
    );
}
