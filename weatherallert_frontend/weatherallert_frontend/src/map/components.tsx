import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { MapContainer, ImageOverlay, GeoJSON, useMapEvents } from 'react-leaflet';
import L, { type LatLngBoundsExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { SynopMarker, SynopPresentation, type SynopStation } from './SynopPresentation';
import { MeteoMarker, MeteoPresentation, type MeteoStation } from './MeteoPresentation';
import { HydroMarker, HydroPresentation, type HydroStation } from './HydroPresentation';
import { POWIAT_DETAIL_MAPS, type PowiatDetailMapInfo } from '../Powiatdetailmaps';
import type { DataType, GeoRect, StationData } from './types';
import {
    DEFAULT_STYLE,
    HOVER_STYLE,
    imageBounds,
    MAP_FIT_PADDING,
    MAP_FRAME_HEIGHT,
    MAP_FRAME_WIDTH,
    MAP_HEIGHT,
    MAP_WIDTH,
    MODAL_FIT_PADDING,
    MODAL_MAP_HEIGHT,
    MODAL_MAP_WIDTH,
    SIDE_MENU_WIDTH,
    TOP_MENU_HEIGHT,
} from './constans';
import { capitalizeWoj, coordsToLatLng, makeToLatLng, parseGpsToMapCoords, pointInGeometry, powiatLabel, type AlertLevelMap } from './utils';
import { useMapFit} from './hooks';
import Draggable from 'react-draggable';

const NO_FEATURES: GeoJSON.Feature[] = [];

/**
 * @brief Górne menu wyboru rodzaju danych (Synoptyczne / Meteorologiczne / Hydrologiczne).
 * @param dataType Aktualnie wybrany rodzaj danych.
 * @param synopCount Liczba stacji synoptycznych.
 * @param meteoCount Liczba stacji meteorologicznych.
 * @param onChange Wywoływane po wyborze rodzaju danych.
 * @return Pasek menu z przyciskami.
 */
export function DataTypeMenu({ dataType, synopCount, meteoCount,hydroCount, onChange,translateKey,themeManager }: {
    dataType: DataType;
    synopCount: number;
    meteoCount: number;
    hydroCount: number;
    onChange: (type: DataType) => void;
    translateKey: Map<string, string>;
    themeManager: Map<string, string>;
}) {
    const bgSecondary = themeManager?.get('theme-bg-secondary') ?? '#f8f9fa';
    const borderPrimary = themeManager?.get('theme-border-primary') ?? '#e0e0e0';
    const textPrimary = themeManager?.get('theme-text-primary') ?? '#333333';
    const bgPressed = themeManager?.get('theme-bg-pressed') ?? '#e0e0e0';
    const textInactive = themeManager?.get('theme-text-muted') ?? '#424242';

    return (
        <div style={{
            position: 'absolute',
            top: TOP_MENU_HEIGHT,                 
            bottom: 0,
            right: 0,                
            width: SIDE_MENU_WIDTH,              
            display: 'flex',
            flexDirection: 'column', 
            alignItems: 'stretch',
            justifyContent: 'flex-start',
            gap: '8px',
            padding: '16px 12px',
            zIndex: 1000,
            background: bgSecondary,
            borderLeft: `1px solid ${borderPrimary}`,   
            boxShadow: '-2px 0 4px rgba(0,0,0,0.05)',
            boxSizing: 'border-box',
        }}>
            <span style={{
                fontWeight: 600,
                fontSize: '12px',
                color: textPrimary,
                marginBottom: 4,
                textAlign: 'center',
            }}>
                {translateKey.get("map-data-type-menu-data-type")}
            </span>

            <button
                onClick={() => onChange('synop')}
                style={{
                    border: 'none',
                    padding: '10px 12px',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: dataType === 'synop' ? 'bold' : 'normal',
                    background: dataType === 'synop' ? '#1a237e' : bgPressed,
                    color: dataType === 'synop' ? '#ffffff' : textInactive,
                    transition: 'all 0.2s ease',
                    boxShadow: dataType === 'synop' ? '0 2px 5px rgba(0,0,0,0.2)' : 'none',
                }}
            >
                {translateKey.get("map-data-type-menu-synoptic-type")} ({synopCount})
                
            </button>

            <button
                onClick={() => onChange('meteo')}
                style={{
                    border: 'none',
                    padding: '10px 12px',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: dataType === 'meteo' ? 'bold' : 'normal',
                    background: dataType === 'meteo' ? '#2e7d32' : bgPressed,
                    color: dataType === 'meteo' ? '#ffffff' : textInactive,
                    transition: 'all 0.2s ease',
                    boxShadow: dataType === 'meteo' ? '0 2px 5px rgba(0,0,0,0.2)' : 'none',
                }}
            >
                {translateKey.get("map-data-type-menu-meteo-type")} ({meteoCount})
            </button>

            <button
                onClick={() => onChange('hydro')}
                style={{
                    border: 'none',
                    padding: '10px 12px',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: dataType === 'hydro' ? 'bold' : 'normal',
                    background: dataType === 'hydro' ? '#777e1a' : bgPressed,
                    color: dataType === 'hydro' ? '#ffffff' : textInactive,
                    transition: 'all 0.2s ease',
                    boxShadow: dataType === 'hydro' ? '0 2px 5px rgba(0,0,0,0.2)' : 'none',
                }}
            >
                {translateKey.get("map-data-type-menu-hydrologic-type")} ({hydroCount})
                
            </button>
        </div>
    );
}
/**
 * @brief Wyszukiwarka stacji
 * 
 * @return 
 */
interface CityScanProps {
    dataType: DataType;
    stationData: StationData[];
    onSelectStation: (station: StationData) => void;
    translateKey: Map<string, string>;
    themeManager: Map<string, string>;
}
export function CityScan({ dataType, stationData, onSelectStation, translateKey, themeManager }: CityScanProps) {
    const [query, setQuery] = useState('');
    const nodeRef = useRef<HTMLDivElement>(null);

    const bgSecondary = themeManager?.get('theme-map-bg-secondary') ?? '#f8f9fa';
    const borderPrimary = themeManager?.get('theme-border-primary') ?? '#e0e0e0';
    const borderStrong = themeManager?.get('theme-border-strong') ?? '#c0c0c0';
    const bgPrimary = themeManager?.get('theme-bg-primary') ?? '#ffffff';
    const textPrimary = themeManager?.get('theme-text-primary') ?? '#222222';
    const textSecondary = themeManager?.get('theme-text-secondary') ?? '#888888';
    const mapCard = themeManager?.get('theme-map-card') ?? '#ffffff';
    const bgPressed = themeManager?.get('theme-bg-pressed') ?? '#eef3ff';

    const filterStation = useMemo<StationData[]>(() => {
        const prefix = query.toLocaleUpperCase();
        if (dataType === 'synop') {
            return (stationData as SynopStation[]).filter((s) =>
                s.station.toLocaleUpperCase().startsWith(prefix)
            );
        }
        if (dataType === 'meteo') {
            return (stationData as MeteoStation[]).filter((s) =>
                s.stationName.toLocaleUpperCase().startsWith(prefix)
            );
        }
        if (dataType === 'hydro') {
            return (stationData as HydroStation[]).filter((s) =>
                s.stationName.toLocaleUpperCase().startsWith(prefix)
            );
        }
        return [];
    }, [query, dataType, stationData]);

    const handlePick = (station: StationData, name: string) => {
        setQuery(name);
        onSelectStation(station);
    };

    return (
        <>
            <Draggable cancel="input,textarea,button,select" nodeRef={nodeRef}>
                <div
                    ref={nodeRef}
                    style={{
                        position: 'fixed',
                        top: TOP_MENU_HEIGHT + 200,
                        left: window.innerWidth - SIDE_MENU_WIDTH,
                        width: SIDE_MENU_WIDTH,
                        padding: '12px 12px',
                        zIndex: 3000,
                        background: bgSecondary,
                        borderLeft: `1px solid ${borderPrimary}`,
                        boxShadow: '-2px 0 4px rgba(0,0,0,0.05)',
                        boxSizing: 'border-box',
                        cursor: 'move',
                    }}
                >
                    <input
                        style={{
                            width: '100%',
                            boxSizing: 'border-box',
                            padding: '10px 12px',
                            borderRadius: 8,
                            border: `1px solid ${borderStrong}`,
                            backgroundColor: bgPrimary,
                            color: textPrimary,
                            fontSize: 14,
                            outline: 'none',
                            cursor: 'text',
                        }}
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Szukaj stacji..."
                        aria-label="Szukaj stacji"
                    />
                    {query.trim() !== '' && (
                        <div
                            style={{
                                marginTop: 8,
                                maxHeight: 260,
                                overflowY: 'auto',
                                background: mapCard,
                                border: `1px solid ${borderPrimary}`,
                                borderRadius: 8,
                                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                            }}
                        >
                            {filterStation.length === 0 ? (
                                <div style={{ padding: '10px 12px', fontSize: 13, color: textSecondary }}>
                                    Brak wyników
                                </div>
                            ) : (
                                filterStation.map((s, i) => {
                                    const name = 'station' in s ? s.station : s.stationName;
                                    return (
                                        <div
                                            key={`${name}-${i}`}
                                            onMouseDown={(e) => e.preventDefault()}
                                            onClick={() => handlePick(s, name)}
                                            style={{
                                                padding: '8px 12px',
                                                fontSize: 14,
                                                color: textPrimary,
                                                cursor: 'pointer',
                                                borderBottom:
                                                    i === filterStation.length - 1
                                                        ? 'none'
                                                        : `1px solid ${borderPrimary}`,
                                            }}
                                            onMouseEnter={(e) => {
                                                (e.currentTarget as HTMLDivElement).style.background = bgPressed;
                                            }}
                                            onMouseLeave={(e) => {
                                                (e.currentTarget as HTMLDivElement).style.background = 'transparent';
                                            }}
                                        >
                                            {name}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}
                </div>
            </Draggable>
        </>
    );
}
/**
 * @brief Warstwa województw na mapie głównej
 * @param geoData Granice województw (GeoJSON).
 * @param onSelect Wywoływane z nazwą województwa po kliknięciu.
 * @return Warstwa GeoJSON
 */
export function VoivodeshipsLayer({ geoData, onSelect }: { geoData: GeoJSON.FeatureCollection | null; onSelect: (rawName: string) => void }) {
    const geoJsonRef = useRef<L.GeoJSON | null>(null);

    if (!geoData) return null;

    const onEachFeature = (feature: GeoJSON.Feature, layer: L.Layer) => {
        const rawName: string = (feature.properties as any)?.nazwa ?? '';
        const path = layer as L.Path;

        layer.on({
            mouseover: () => {
                path.setStyle(HOVER_STYLE);
                path.bringToFront();
            },
            mouseout: () => {
                geoJsonRef.current?.resetStyle(path);
            },
            click: () => {
                onSelect(rawName);
            },
        });

        layer.bindTooltip(capitalizeWoj(rawName), { sticky: true });
    };

    return (
        <GeoJSON
            ref={geoJsonRef}
            data={geoData}
            coordsToLatLng={coordsToLatLng as any}
            style={() => DEFAULT_STYLE}
            onEachFeature={onEachFeature}
        />
    );
}

/**
 * @brief Warstwa powiatów wybranego województwa.
 * @param features Obiekty GeoJSON powiatów.
 * @param info Kadr geograficzny obrazka województwa.
 * @param onSelect Wywoływane z kodem powiatu po kliknięciu.
 * @return Warstwa GeoJSON.
 */
export function PowiatsLayer({ features, info, onSelect, translateKey }: { 
    features: GeoJSON.Feature[]; 
    info: GeoRect; 
    onSelect: (code: string) => void; 
    translateKey: Map<string, string>;
}) {
    const geoJsonRef = useRef<L.GeoJSON | null>(null);
    const data = useMemo<GeoJSON.FeatureCollection>(() => ({ type: 'FeatureCollection', features }), [features]);
    const toLatLng = useMemo(() => (coords: number[]) => {
        const [lng, lat] = coords;
        const y = ((lat - info.minLat) / (info.maxLat - info.minLat)) * 1000;
        const x = ((lng - info.minLng) / (info.maxLng - info.minLng)) * 1000;
        return L.latLng(y, x);
    }, [info]);

    if (features.length === 0) return null;

    const onEachFeature = (feature: GeoJSON.Feature, layer: L.Layer) => {
        const code: string = (feature.properties as any)?.code ?? '';
        const path = layer as L.Path;
        const detail = POWIAT_DETAIL_MAPS[code];

        layer.on({
            mouseover: () => {
                path.setStyle(HOVER_STYLE);
                path.bringToFront();
            },
            mouseout: () => {
                geoJsonRef.current?.resetStyle(path);
            },
            click: () => {
                if (detail) onSelect(code);
            },
        });

        const fallbackName: string = (feature.properties as any)?.name ?? '';
        const originalLabel = detail ? powiatLabel(detail) : fallbackName;
        
        const prefix = `${translateKey.get("map-country") || "Powiat"} `;
        
        const translatedLabel = originalLabel.replace(/^Powiat\s+/i, prefix);

        layer.bindTooltip(translatedLabel, { sticky: true });
    };

    return (
        <GeoJSON
            ref={geoJsonRef}
            data={data}
            coordsToLatLng={toLatLng as any}
            style={() => DEFAULT_STYLE}
            onEachFeature={onEachFeature}
        />
    );
}

/**
 * @brief Zamykanie widoku, gdy kliknięcie wypadnie poza kształtem (geometrią) na mapie modala.
 * @param geo Kadr geograficzny obrazka.
 * @param aspect Proporcja szerokości do wysokości obrazka.
 * @param geometry Geometria, której wnętrze nie zamyka widoku.
 * @param onClose Wywoływane po kliknięciu poza geometrią.
 * @return null (komponent nie renderuje elementów).
 */
export function OutsideShapeCloser({ geo, aspect, geometry, onClose }: { geo: GeoRect; aspect: number; geometry?: GeoJSON.Geometry; onClose: () => void }) {
    useMapEvents({
        click: (e) => {
            if (!geometry) return;
            const y = e.latlng.lat;
            const x = e.latlng.lng;
            const lat = geo.minLat + (y / 1000) * (geo.maxLat - geo.minLat);
            const lng = geo.minLng + (x / (1000 * aspect)) * (geo.maxLng - geo.minLng);
            if (!pointInGeometry(lng, lat, geometry)) onClose();
        },
    });
    return null;
}

/**
 * @brief Widok województwa (obrazek powiatów) albo widok powiatu (obrazek gmin).
 * @param imageUrl Adres obrazka podkładu.
 * @param geo Kadr geograficzny obrazka.
 * @param aspect Proporcja szerokości do wysokości obrazka.
 * @param stations Stacje do pokazania na mapie.
 * @param dataType Rodzaj danych (wybór typu znacznika).
 * @param geometry Geometria używana do wykrywania kliknięcia poza kształtem.
 * @param onClose Wywoływane po kliknięciu poza kształtem.
 * @param overlay Dodatkowa warstwa rysowana nad obrazkiem.
 * @return Mapa Leaflet w kontenerze blokującym propagację zdarzeń myszy.
 */
export function ModalMap({ imageUrl, geo, aspect = 1, stations, dataType, geometry, onClose, overlay,translateKey,themeManager }: {
    imageUrl: string;
    geo: GeoRect;
    aspect?: number;
    stations: StationData[];
    dataType: DataType;
    geometry?: GeoJSON.Geometry;
    onClose: () => void;
    overlay?: ReactNode;
    translateKey: Map<string, string>;
    themeManager: Map<string, string>;
}) {
    const H = 1000;
    const W = 1000 * aspect;
    const bounds: LatLngBoundsExpression = [[0, 0], [H, W]];
    const containerRef = useRef<HTMLDivElement | null>(null);

    const mapBg = themeManager?.get('theme-map-bg') ?? '#ffffff';
    const mapKey = `${themeManager?.get('theme-bg-primary') ?? ''}-${imageUrl}`;

    const toXY = (lat: number, lng: number): [number, number] => {
        const y = ((lat - geo.minLat) / (geo.maxLat - geo.minLat)) * H;
        const x = ((lng - geo.minLng) / (geo.maxLng - geo.minLng)) * W;
        return [y, x];
    };

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const stop = (e: MouseEvent) => e.stopPropagation();
        el.addEventListener('click', stop);
        el.addEventListener('mousedown', stop);
        el.addEventListener('dblclick', stop);
        return () => {
            el.removeEventListener('click', stop);
            el.removeEventListener('mousedown', stop);
            el.removeEventListener('dblclick', stop);
        };
    }, []);

    return (
        <div ref={containerRef}>
            <MapContainer
                key={mapKey}
                crs={L.CRS.Simple}
                bounds={bounds}
                boundsOptions={{ padding: MODAL_FIT_PADDING}}
                zoomSnap={0}
                minZoom={-3}
                maxZoom={3}
                maxBounds={bounds}
                maxBoundsViscosity={1.0}
                zoomControl={false}
                attributionControl={false}
                doubleClickZoom={false}
                dragging={false}
                keyboard={false}
                style={{
                    height: MODAL_MAP_HEIGHT,
                    width: MODAL_MAP_WIDTH,
                    background: 'transparent',
                }}
            >
                <ImageOverlay url={imageUrl} bounds={bounds} />
                {overlay}
                <OutsideShapeCloser geo={geo} aspect={aspect} geometry={geometry} onClose={onClose} />
                {stations.map((item, index) => {
                    if (item.latitudeGeo == null || item.longitudeGeo == null) return null;
                    const pos = toXY(item.latitudeGeo, item.longitudeGeo);
                    if (dataType === 'synop') {
                        const s = item as SynopStation;
                        return <SynopMarker key={`synop-${s.stationId || index}`} item={s} position={pos} translateKey={translateKey}/>;
                    }
                    if(dataType==='meteo'){
                        const m = item as MeteoStation;
                        return <MeteoMarker key={`meteo-${m.stationCode || index}`} item={m} position={pos} translateKey={translateKey}/>;
                    }
                    if(dataType==='hydro'){
                        const h = item as HydroStation;
                        return <HydroMarker key={`hydro-${h.stationCode || index}`} item={h} position={pos} translateKey={translateKey}/>;
                    }
                })}
            </MapContainer>
        </div>
    );
}

interface MainMapProps {
    dataType: DataType;
    loading: boolean;
    isModalOpen: boolean;
    geoData: GeoJSON.FeatureCollection | null;
    displayedSynop: SynopStation[];
    displayedMeteo: MeteoStation[];
    displayedHydro: HydroStation[];
    powiatGeoData: GeoJSON.FeatureCollection | null;
    alertLevels: AlertLevelMap;
    onSelectProvince: (rawName: string) => void;
    translateKey: Map<string, string>;
    themeManager: Map<string, string>;
}

/**
 * @brief Główna mapa Polski z warstwą województw oraz stacjami SYNOP lub METEO.
 * @param props Rodzaj danych, flagi stanu, granice województw, stacje do pokazania i obsługa wyboru województwa.
 * @return Kontener z mapą głównego ekranu.
 */
export function MainMap({ dataType, loading, isModalOpen, geoData, displayedSynop, displayedMeteo,displayedHydro, powiatGeoData, alertLevels, onSelectProvince,translateKey,themeManager }: MainMapProps) {
    const mapRef = useRef<L.Map | null>(null);

    useMapFit(mapRef, loading);

    const mapBg = themeManager?.get('theme-bg-primary') ?? '#ffffff';
    const mapFrame = themeManager?.get('theme-bg-primary') ?? '#ffffff';
    const mapDim = themeManager?.get('theme-map-dim') ?? 'rgba(0,0,0,0.35)';
    const mapCard = themeManager?.get('theme-map-card') ?? '#ffffff';
    const mapTitleSynop = themeManager?.get('theme-map-title-synop') ?? '#1a237e';
    const mapTitleMeteo = themeManager?.get('theme-map-title-meteo') ?? '#2e7d32';
    const mapKey = `${themeManager?.get('theme-bg-primary') ?? ''}-${themeManager?.get('theme-map-image-synop') ?? ''}-${themeManager?.get('theme-map-image-hydro') ?? ''}`;

    return (
    <div
        style={{
            position: 'absolute',
            top: TOP_MENU_HEIGHT,
            left: 0,
            right: SIDE_MENU_WIDTH,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: mapBg,
        }}
    >
        <div
            style={{
                position: 'relative',
                width: MAP_FRAME_WIDTH,
                height: MAP_FRAME_HEIGHT,
                flex: 'none',
                background: mapFrame,
                borderRadius: 8,
                overflow: 'hidden',
                filter: isModalOpen ? 'blur(6px) brightness(0.7)' : 'none',
                transition: 'filter 0.25s ease',
            }}
        >
            <MapContainer
                key={mapKey}
                ref={mapRef}
                crs={L.CRS.Simple}
                center={[MAP_HEIGHT / 2, MAP_WIDTH / 2]}
                bounds={imageBounds}
                boundsOptions={{ padding: MAP_FIT_PADDING }}
                zoomSnap={0}
                minZoom={-3}
                maxZoom={5}
                maxBounds={imageBounds}
                maxBoundsViscosity={1.0}
                doubleClickZoom={false}
                dragging={false}
                keyboard={false}
                style={{ height: '100%', width: '100%', background: mapFrame }}
            >
                {dataType==='meteo'||dataType==='synop'?(
                        <ImageOverlay url={themeManager?.get('theme-map-image-synop') ?? '/polska_mapa_szara.png'} bounds={imageBounds} />
                    ) : (
                        <ImageOverlay url={themeManager?.get('theme-map-image-hydro') ?? '/polska_mapa_rzeki.png'} bounds={imageBounds} />
                    )}
                <VoivodeshipsLayer geoData={geoData} onSelect={onSelectProvince} />
                {dataType === 'synop' ? (
                    <SynopPresentation
                        stations={displayedSynop}
                        getPosition={parseGpsToMapCoords}
                        translateKey={translateKey}
                    />
                ) : dataType === 'meteo' ? (
                    <MeteoPresentation
                        stations={displayedMeteo}
                        getPosition={parseGpsToMapCoords}
                        translateKey={translateKey}
                    />
                ) : (
                    <HydroPresentation
                        stations={displayedHydro}
                        getPosition={parseGpsToMapCoords}
                        translateKey={translateKey}
                    />
                )}
            </MapContainer>

            {loading && (
                <div style={{
                    position: 'absolute',
                    top: 12,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 1100,
                    padding: '6px 14px',
                    borderRadius: 16,
                    background: mapCard,
                    boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: dataType === 'synop' ? mapTitleSynop : mapTitleMeteo,
                }}>
                    {translateKey.get("map-loading-stations")}
                    ({dataType === 'synop' ? 'Synop' : dataType === 'meteo' ? 'Meteo' : 'Hydro'})...
                </div>
            )}
        </div>
    </div>
);
}

interface ProvinceModalProps {
    dataType: DataType;
    selectedProvince: string;
    selectedPowiat: string | null;
    modalTitle: string;
    provinceInfo?: GeoRect & { file: string };
    provinceGeometry?: GeoJSON.Geometry;
    provincePowiatFeatures: GeoJSON.Feature[];
    provinceStationsShown: StationData[];
    powiatInfo?: PowiatDetailMapInfo;
    powiatGeometry?: GeoJSON.Geometry;
    powiatAlertFeatures: GeoJSON.Feature[];
    alertLevels: AlertLevelMap;
    powiatStations: StationData[];
    onSelectPowiat: (code: string | null) => void;
    onClose: () => void;
    translateKey: Map<string, string>;
    themeManager: Map<string, string>;
}

/**
 * @brief Okno modalne ze szczegółową mapą: widok województwa (powiaty) albo widok powiatu (gminy).
 * @param props Dane wyświetlanego województwa i powiatu oraz obsługa wyboru powiatu i zamknięcia.
 * @return Nakładka modalna z tytułem, przyciskiem zamknięcia i mapą.
 */
export function ProvinceModal({
    dataType,
    selectedProvince,
    selectedPowiat,
    modalTitle,
    provinceInfo,
    provinceGeometry,
    provincePowiatFeatures,
    provinceStationsShown,
    powiatInfo,
    powiatGeometry,
    powiatAlertFeatures,
    alertLevels,
    powiatStations,
    onSelectPowiat,
    onClose,
    translateKey,
    themeManager
}: ProvinceModalProps) {
    const mapDim = themeManager.get('theme-map-dim') ?? 'rgba(0,0,0,0.35)';
    const mapCard = themeManager.get('theme-map-card') ?? '#ffffff';
    const mapTitleSynop = themeManager.get('theme-map-title-synop') ?? '#1a237e';
    const mapTitleMeteo = themeManager.get('theme-map-title-meteo') ?? '#2e7d32';

    return (
        <div
            onClick={onClose}
            style={{
                position: 'fixed',
                inset: 0,
                background: 'transparent',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 2000,
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                <h2 style={{ margin: 0, color: dataType === 'synop' ? mapTitleSynop : mapTitleMeteo, pointerEvents: 'none' }}>
                    {modalTitle}
                </h2>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onClose();
                    }}
                    aria-label="Zamknij"
                    style={{
                        background: 'rgba(0,0,0,0.35)',
                        border: 'none',
                        borderRadius: '50%',
                        width: 32,
                        height: 32,
                        fontSize: 20,
                        lineHeight: 1,
                        cursor: 'pointer',
                        color: 'white',
                    }}
                >
                    ×
                </button>
            </div>

            {selectedPowiat && powiatInfo ? (
                <ModalMap
                    key={`${translateKey.get("map-country")}-${selectedPowiat}`}
                    imageUrl={
                        dataType === 'meteo' || dataType === 'synop'
                            ? `/powiat_detail/${powiatInfo.file}`
                            : `/rzeki/powiat_detail/${powiatInfo.file}`
                    }
                    geo={powiatInfo}
                    aspect={powiatInfo.aspect}
                    stations={powiatStations}
                    dataType={dataType}
                    geometry={powiatGeometry}
                    onClose={() => onSelectPowiat(null)}
                    translateKey={translateKey}
                    themeManager={themeManager}
                />
            ) : provinceInfo ? (
                <ModalMap
                    key={`woj-${selectedProvince}`}
                    imageUrl={
                        dataType === 'meteo' || dataType === 'synop'
                            ? `/powiaty/${provinceInfo.file}`
                            : `/rzeki/powiaty/${provinceInfo.file}`
                    }
                    geo={provinceInfo}
                    stations={provinceStationsShown}
                    dataType={dataType}
                    geometry={provinceGeometry}
                    onClose={onClose}
                    overlay={
                        <>
                            <PowiatsLayer features={provincePowiatFeatures} info={provinceInfo} onSelect={onSelectPowiat} translateKey={translateKey}/>
                        </>
                    }
                    translateKey={translateKey}
                    themeManager={themeManager}
                />
            ) : (
                <p style={{ color: mapTitleSynop }}>Brak mapy powiatów dla tego województwa.</p>
            )}
        </div>
    );
}