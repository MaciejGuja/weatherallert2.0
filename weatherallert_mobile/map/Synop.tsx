import type * as GeoJSON from 'geojson';
import React, {
    forwardRef,
    useCallback,
    useEffect,
    useImperativeHandle,
    useMemo,
    useRef,
    useState,
    type ReactNode,
    type RefObject,
} from 'react';
import {
    Animated,
    Image,
    Keyboard,
    Modal,
    PanResponder,
    Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
    type GestureResponderEvent,
    type ImageSourcePropType,
    type NativeTouchEvent,
} from 'react-native';
import Svg, { G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { MeteoMarker, MeteoPresentation, filterCapitalMeteo, normalizeMeteoData, type MeteoStation } from './Meteo';
import { HydroMarker, HydroPresentation, filterCapitalHydro, normalizeHydroData, type HydroStation } from './Hydro';
import { POWIAT_DETAIL_MAPS, type PowiatDetailMapInfo } from '../assets/powiat_detail/powiatDetailMaps';
import type { MeteoAllertDataProps } from '../WeatherAPI/AllertDataCollector';

declare global {
    interface NodeRequire {
        context(directory: string, useSubdirectories: boolean, regExp: RegExp): {
            (id: string): any;
            keys(): string[];
        };
    }
}

const API_URL = Platform.OS === 'android' ? 'http://192.168.0.100:8080' : 'http://192.168.0.100:8080';
export const PAGE_GAP = 16;
export const BOTTOM_MENU_HEIGHT = 96;
export const APP_HEADER_HEIGHT = 140;
export const APP_NAV_HEIGHT = 164;
export const MAP_FIT_PADDING: [number, number] = [0, 0];
export const MODAL_FIT_PADDING: [number, number] = [15, 15];

export const MAP_HEIGHT = 1000;
export const MAP_WIDTH = 1000;

export const MAP_IMAGE_GRAY: ImageSourcePropType = require('../assets/polska_mapa_szara.png');
export const MAP_IMAGE_RIVERS: ImageSourcePropType = require('../assets/polska_mapa_rzeki.png');
export const MAP_IMAGE_GRAY_DARK: ImageSourcePropType = require('../assets/polska_mapa_szara_dark.png');
export const MAP_IMAGE_RIVERS_DARK: ImageSourcePropType = require('../assets/polska_mapa_rzeki_dark.png');

const MAP_IMAGES: Record<string, ImageSourcePropType> = {
    'assets/polska_mapa_szara.png': require('../assets/polska_mapa_szara.png'),
    'assets/polska_mapa_rzeki.png': require('../assets/polska_mapa_rzeki.png'),
    '/polska_mapa_szara.png': require('../assets/polska_mapa_szara.png'),
    '/polska_mapa_rzeki.png': require('../assets/polska_mapa_rzeki.png'),

    'assets/polska_mapa_szara_dark.png': require('../assets/polska_mapa_szara_dark.png'),
    'assets/polska_mapa_rzeki_dark.png': require('../assets/polska_mapa_rzeki_dark.png'),
    '/polska_mapa_szara_dark.png': require('../assets/polska_mapa_szara_dark.png'),
    '/polska_mapa_rzeki_dark.png': require('../assets/polska_mapa_rzeki_dark.png'),

    'assets/polska_mapa_szara_cream.png': require('../assets/polska_mapa_szara_cream.png'),
    'assets/polska_mapa_rzeki_cream.png': require('../assets/polska_mapa_rzeki_cream.png'),
    '/polska_mapa_szara_cream.png': require('../assets/polska_mapa_szara_cream.png'),
    '/polska_mapa_rzeki_cream.png': require('../assets/polska_mapa_rzeki_cream.png'),
};

function resolveMapImage(themeManager: Map<string, string> | undefined, dataType: DataType): ImageSourcePropType {
    const key = dataType === 'meteo' || dataType === 'synop'
        ? themeManager?.get('theme-map-image-synop')
        : themeManager?.get('theme-map-image-hydro');
    const fallback = dataType === 'meteo' || dataType === 'synop' ? MAP_IMAGE_GRAY : MAP_IMAGE_RIVERS;
    if (!key) return fallback;
    return MAP_IMAGES[key] ?? fallback;
}

export const GEO_BOUNDS = {
    minLat: 48.9,
    maxLat: 55.0,
    minLng: 14.0,
    maxLng: 24.2
};

export const DEFAULT_STYLE = {
    fill: 'rgba(255,255,255,0.01)',
    fillOpacity: 1,
    stroke: 'transparent',
    strokeWidth: 0,
};

export const HOVER_STYLE = {
    fill: '#ffca28',
    fillOpacity: 0.45,
    stroke: '#ffffff',
    strokeWidth: 3,
};

export const WOJ_TERYT: Record<string, string> = {
    "dolnośląskie": "02", "kujawsko-pomorskie": "04", "lubelskie": "06", "lubuskie": "08",
    "łódzkie": "10", "małopolskie": "12", "mazowieckie": "14", "opolskie": "16",
    "podkarpackie": "18", "podlaskie": "20", "pomorskie": "22", "śląskie": "24",
    "świętokrzyskie": "26", "warmińsko-mazurskie": "28", "wielkopolskie": "30", "zachodniopomorskie": "32",
};

export const POWIAT_MAPS: Record<string, ProvinceMapInfo> = {
    "śląskie": { file: "powiaty_slaskie.png", minLng: 17.9574, maxLng: 20.0516, minLat: 49.3258, maxLat: 51.1676 },
    "opolskie": { file: "powiaty_opolskie.png", minLng: 16.8364, maxLng: 18.7669, minLat: 49.9236, maxLat: 51.2435 },
    "wielkopolskie": { file: "powiaty_wielkopolskie.png", minLng: 15.6432, maxLng: 19.2381, minLat: 51.0016, maxLat: 53.758 },
    "zachodniopomorskie": { file: "powiaty_zachodniopomorskie.png", minLng: 14.0085, maxLng: 17.0965, minLat: 52.5469, maxLat: 54.6475 },
    "świętokrzyskie": { file: "powiaty_swietokrzyskie.png", minLng: 19.6178, maxLng: 21.9557, minLat: 50.1397, maxLat: 51.3887 },
    "kujawsko-pomorskie": { file: "powiaty_kujawsko_pomorskie.png", minLng: 17.1467, maxLng: 19.8622, minLat: 52.2726, maxLat: 53.8391 },
    "podlaskie": { file: "powiaty_podlaskie.png", minLng: 21.4989, maxLng: 24.0404, minLat: 52.1947, maxLat: 54.4956 },
    "dolnośląskie": { file: "powiaty_dolnoslaskie.png", minLng: 14.6983, maxLng: 17.9144, minLat: 50.028, maxLat: 51.8731 },
    "podkarpackie": { file: "powiaty_podkarpackie.png", minLng: 21.046, maxLng: 23.6441, minLat: 48.9293, maxLat: 50.8932 },
    "małopolskie": { file: "powiaty_malopolskie.png", minLng: 18.9897, maxLng: 21.5144, minLat: 49.1248, maxLat: 50.5742 },
    "pomorskie": { file: "powiaty_pomorskie.png", minLng: 16.5811, maxLng: 19.7667, minLat: 53.4372, maxLat: 54.8902 },
    "warmińsko-mazurskie": { file: "powiaty_warminsko_mazurskie.png", minLng: 18.9805, maxLng: 22.9532, minLat: 53.0865, maxLat: 54.5059 },
    "łódzkie": { file: "powiaty_lodzkie.png", minLng: 17.9711, maxLng: 20.7627, minLat: 50.7813, maxLat: 52.4561 },
    "mazowieckie": { file: "powiaty_mazowieckie.png", minLng: 19.1044, maxLng: 23.2832, minLat: 50.9144, maxLat: 53.5805 },
    "lubelskie": { file: "powiaty_lubelskie.png", minLng: 21.5143, maxLng: 24.247, minLat: 50.1704, maxLat: 52.3692 },
    "lubuskie": { file: "powiaty_lubuskie.png", minLng: 14.4589, maxLng: 16.4921, minLat: 51.2928, maxLat: 53.1944 },
};

export type DataType = 'synop' | 'meteo' | 'hydro';
export type StationData = SynopStation | MeteoStation | HydroStation;
export interface ProvinceMapInfo {
    file: string,
    minLat: number,
    maxLat: number,
    minLng: number,
    maxLng: number,
}
export type GeoRect = Pick<ProvinceMapInfo, 'minLat' | 'maxLat' | 'minLng' | 'maxLng'>;
export type Ring = number[][];
export type LatLng = { lat: number; lng: number };
export type MapHandle = { fitBounds: () => void };
export type AlertLevel = 1 | 2 | 3;
export type AlertLevelMap = Map<string, AlertLevel>;
type InvScale = Animated.AnimatedInterpolation<number>;

const pct = (v: number) => `${v}%` as `${number}%`;

export interface SynopStation {
    stationId: string | null;
    station: string;
    province: string | null;
    country: string | null;
    measurementData: string | null;
    measurementHour: string | null;
    temprature: string | null;
    windSpeed: string | null;
    windDirection: string | null;
    relativeHumidity: string | null;
    totalPrecipitation: string | null;
    airPressure: string | null;
    latitudeGeo: number | null;
    longitudeGeo: number | null;
}

export function parseGpsToMapCoords(lat: number, lng: number): [number, number] {
    const y = ((lat - GEO_BOUNDS.minLat) / (GEO_BOUNDS.maxLat - GEO_BOUNDS.minLat)) * MAP_HEIGHT;
    const x = ((lng - GEO_BOUNDS.minLng) / (GEO_BOUNDS.maxLng - GEO_BOUNDS.minLng)) * MAP_WIDTH;
    return [y, x];
}

export function coordsToLatLng(coords: number[]): LatLng {
    const [lng, lat] = coords;
    const [y, x] = parseGpsToMapCoords(lat, lng);
    return { lat: y, lng: x };
}

export function rayCastInRing(lng: number, lat: number, ring: Ring): boolean {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i];
        const [xj, yj] = ring[j];
        const intersect = (yi > lat) !== (yj > lat) &&
            lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
        if (intersect) inside = !inside;
    }
    return inside;
}

export function pointInGeometry(lng: number, lat: number, geometry: GeoJSON.Geometry): boolean {
    if (geometry.type === 'Polygon') {
        const rings = geometry.coordinates as unknown as Ring[];
        if (rings.length === 0 || !rayCastInRing(lng, lat, rings[0])) return false;
        for (let h = 1; h < rings.length; h++) {
            if (rayCastInRing(lng, lat, rings[h])) return false;
        }
        return true;
    }
    if (geometry.type === 'MultiPolygon') {
        const polygons = geometry.coordinates as unknown as Ring[][];
        for (const rings of polygons) {
            if (rings.length === 0 || !rayCastInRing(lng, lat, rings[0])) continue;
            let inHole = false;
            for (let h = 1; h < rings.length; h++) {
                if (rayCastInRing(lng, lat, rings[h])) { inHole = true; break; }
            }
            if (!inHole) return true;
        }
        return false;
    }
    return false;
}

export function capitalizeWoj(name: string): string {
    return name.replace(/(^|[\s-])\p{L}/gu, (c) => c.toUpperCase());
}

export function powiatLabel(info: PowiatDetailMapInfo): string {
    return info.subdivided ? `Powiat ${info.name}` : info.name;
}

export function flattenBackendResponse(data: Record<string, any[]> | any[]): any[] {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    return Object.values(data).flat();
}

export function normalizeSynopData(item: any): SynopStation {
    const latRaw = item.latitudeGeo ?? item.lat;
    const lonRaw = item.longitudeGeo ?? item.lon;
    const lat = latRaw != null ? parseFloat(String(latRaw)) : null;
    const lon = lonRaw != null ? parseFloat(String(lonRaw)) : null;

    return {
        stationId: item.stationId ?? null,
        station: item.station ?? 'Nieznana stacja',
        province: item.province ?? null,
        country: item.country ?? null,
        measurementData: item.measurementData ?? null,
        measurementHour: item.measurementHour ?? null,
        temprature: item.temprature ?? null,
        windSpeed: item.windSpeed ?? null,
        windDirection: item.windDirection ?? null,
        relativeHumidity: item.relativeHumidity ?? null,
        totalPrecipitation: item.totalPrecipitation ?? null,
        airPressure: item.airPressure ?? null,
        latitudeGeo: lat === null || Number.isNaN(lat) ? null : lat,
        longitudeGeo: lon === null || Number.isNaN(lon) ? null : lon,
    };
}

export function stationsInGeometry(stations: StationData[], geometry?: GeoJSON.Geometry | null | undefined): StationData[] {
    if (!geometry) return [];
    return stations.filter(s => {
        if (s.latitudeGeo === null || s.longitudeGeo === null) return false;
        return pointInGeometry(s.longitudeGeo, s.latitudeGeo, geometry);
    });
}

export function stationsInProvince(stations: StationData[], geoData: GeoJSON.FeatureCollection | null, provinceNazwa: string): StationData[] {
    if (!geoData) return [];
    const provinceFeature = geoData.features.find(f => ((f.properties as any)?.nazwa as string | undefined)?.toLowerCase() === provinceNazwa.toLowerCase());
    if (!provinceFeature) return [];
    return stations.filter(s => {
        if (s.latitudeGeo === null || s.longitudeGeo === null) return false;
        return pointInGeometry(s.longitudeGeo, s.latitudeGeo, provinceFeature.geometry);
    });
}

export function stationKey(s: StationData): string {
    return 'stationId' in s ? `synop:${s.stationId ?? s.station}` : `meteo:${s.stationCode ?? s.stationName}`;
}

export function stationLabel(s: StationData): string {
    return 'stationId' in s ? s.station : s.stationName;
}

export function pickOnePerPowiat(stations: StationData[], powiatFeatures: GeoJSON.Feature[], preferKeys: Set<string>): StationData[] {
    const groups = new Map<string, StationData[]>();
    stations.forEach((s, i) => {
        const lat = s.latitudeGeo;
        const lng = s.longitudeGeo;
        if (lat == null || lng == null) return;
        const feature = powiatFeatures.find(pf => pointInGeometry(lng, lat, pf.geometry));
        const groupId: string = (feature?.properties as any)?.code ?? `poza-${i}`;
        const list = groups.get(groupId);
        if (list) list.push(s); else groups.set(groupId, [s]);
    });
    const result: StationData[] = [];

    for (const list of groups.values()) {
        const preferred = list.filter(s => preferKeys.has(stationKey(s)));
        let pool: StationData[];
        if (preferred.length > 0) {
            pool = preferred;
        } else {
            pool = list;
        }
        const sorted = [...pool].sort((a, b) =>
            stationLabel(a).localeCompare(stationLabel(b), 'pl')
        );
        if (sorted.length > 0) {
            result.push(sorted[0]);
        }
    }
    return result;
}

export function buildAlertLevelMap(alerts: MeteoAllertDataProps[], now: number = Date.now()): AlertLevelMap {
    const result: AlertLevelMap = new Map();
    for (const alert of alerts) {
        const digit = String(alert.level ?? '').match(/[1-3]/)?.[0];
        if (!digit) continue;
        const level = Number(digit) as AlertLevel;

        const from = Date.parse(alert.validFrom);
        const to = Date.parse(alert.validTo);
        if (!Number.isNaN(from) && now < from) continue;
        if (!Number.isNaN(to) && now > to) continue;

        for (const code of alert.teryt ?? []) {
            const key = String(code).trim();
            if (!key) continue;
            const prev = result.get(key) ?? 0;
            if (level > prev) result.set(key, level);
        }
    }
    return result;
}

export function levelForCode(levels: AlertLevelMap, code: string): number {
    if (!code || levels.size === 0) return 0;
    let best = 0;
    for (const [key, level] of levels) {
        if (level > best && (code.startsWith(key) || key.startsWith(code))) best = level;
    }
    return best;
}

export function makeToLatLng(geo: GeoRect, aspect: number = 1) {
    return (coords: number[]): LatLng => {
        const [lng, lat] = coords;
        const y = ((lat - geo.minLat) / (geo.maxLat - geo.minLat)) * 1000;
        const x = ((lng - geo.minLng) / (geo.maxLng - geo.minLng)) * 1000 * aspect;
        return { lat: y, lng: x };
    };
}

const MAP_ASSETS = require.context('../assets', true, /^\.\/(rzeki\/)?(powiaty|powiat_detail)\/.*\.png$/);

function assetSource(file: string | number): ImageSourcePropType {
    if (typeof file === 'number') return file;
    const key = `.${file}`;
    return MAP_ASSETS.keys().includes(key) ? MAP_ASSETS(key) : { uri: file };
}

function geometryToPath(geometry: GeoJSON.Geometry | null | undefined, toLatLng: (coords: number[]) => LatLng): string {
    if (!geometry) return '';
    const ringToPath = (ring: number[][]) =>
        ring.map((c, i) => {
            const p = toLatLng(c);
            return `${i === 0 ? 'M' : 'L'}${p.lng.toFixed(1)} ${(MAP_HEIGHT - p.lat).toFixed(1)}`;
        }).join('') + 'Z';
    if (geometry.type === 'Polygon') {
        return (geometry.coordinates as number[][][]).map(ringToPath).join('');
    }
    if (geometry.type === 'MultiPolygon') {
        return (geometry.coordinates as number[][][][]).map(poly => poly.map(ringToPath).join('')).join('');
    }
    return '';
}

function geometryCenter(geometry: GeoJSON.Geometry | null | undefined, toLatLng: (coords: number[]) => LatLng): { x: number; y: number } {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    const visit = (ring: number[][]) => {
        ring.forEach((c) => {
            const p = toLatLng(c);
            if (p.lng < minX) minX = p.lng;
            if (p.lng > maxX) maxX = p.lng;
            if (p.lat < minY) minY = p.lat;
            if (p.lat > maxY) maxY = p.lat;
        });
    };
    if (geometry?.type === 'Polygon') {
        (geometry.coordinates as number[][][]).forEach(visit);
    } else if (geometry?.type === 'MultiPolygon') {
        (geometry.coordinates as number[][][][]).forEach(poly => poly.forEach(visit));
    }
    if (!Number.isFinite(minX)) return { x: 0, y: 0 };
    return { x: (minX + maxX) / 2, y: MAP_HEIGHT - (minY + maxY) / 2 };
}

const CAPITAL_ALIASES: Array<string> = [
    'BIAŁYSTOK',
    'KATOWICE',
    'GDAŃSK',
    'GORZÓW WIELKOPOLSKI',
    'GORZÓW WLKP',
    'GORZÓW',
    'ZIELONA GÓRA',
    'WROCŁAW',
    'POZNAŃ',
    'KRAKÓW',
    'SZCZECIN',
    'OLSZTYN',
    'KIELCE',
    'WARSZAWA',
    'RZESZÓW',
    'LUBLIN',
    'ŁÓDŹ',
    'OPOLE',
    'TORUŃ',
];

export function filterCapitalStations(stations: SynopStation[]): SynopStation[] {
    const matchedCapitals: SynopStation[] = [];

    CAPITAL_ALIASES.forEach((capitalName) => {
        const found = stations.find(s => s.station.trim().toUpperCase().includes(capitalName));
        if (found) {
            matchedCapitals.push(found);
        }
    });

    return matchedCapitals;
}

function makeSynopDotIcon(label: string, temp?: string | null): React.ReactElement {
    const tempText = temp !== undefined && temp !== null && temp !== '' ? `${temp}°C` : '';

    return (
        <>
            <View style={styles.synopDot} />
            <View style={styles.synopLabelBox} pointerEvents="none">
                <Text style={styles.synopLabelName} numberOfLines={1}>{label}</Text>
                {tempText !== '' && <Text style={styles.synopLabelValue}>{tempText}</Text>}
            </View>
        </>
    );
}

function SynopMeta({ text }: { text: string }) {
    return <Text style={styles.popupMeta}>{text}</Text>;
}

function SynopRow({ label, value }: { label: string; value: string }) {
    return (
        <Text style={styles.popupValue}>
            <Text style={styles.popupBold}>{label}</Text> {value}
        </Text>
    );
}

export function SynopMarker({ item, position, translateKey, invScale }: { item: SynopStation; position: [number, number]; translateKey: Map<string, string>; invScale?: InvScale }) {
    const [popupOpen, setPopupOpen] = useState(false);

    const name = item.station;
    const temp = item.temprature;
    const pressure = item.airPressure;
    const humidity = item.relativeHumidity;
    const wind = item.windSpeed;
    const windDirection = item.windDirection;
    const precipitation = item.totalPrecipitation;
    const t = (key: string) => translateKey.get(key) ?? '';

    const dotIcon = useMemo(() => makeSynopDotIcon(name, temp), [name, temp, translateKey]);

    const popupContent = (
        <View>
            <View style={styles.popupHeader}>
                <Text style={styles.popupTitle}>{name}</Text>
                <Text style={styles.popupBadge}>SYNOP</Text>
            </View>
            {!!item.stationId && <SynopMeta text={`${t("map-marker-synop-station-id")} ${item.stationId}`} />}
            {!!item.province && <SynopMeta text={`${t("map-marker-synop-province")} ${item.province}`} />}
            {!!item.country && <SynopMeta text={`${t("map-marker-synop-country")} ${item.country}`} />}
            {!!item.measurementData && <SynopMeta text={`${t("map-marker-synop-measurement-date")} ${item.measurementData}`} />}
            {!!item.measurementHour && <SynopMeta text={`${t("map-marker-synop-measurement-hour")} ${item.measurementHour}`} />}
            <View style={styles.popupDivider} />
            <SynopRow label={t("map-marker-synop-temperature")} value={`${temp ?? 'b.d.'} °C`} />
            <SynopRow label={t("map-marker-synop-pressure")} value={`${pressure ?? 'b.d.'} hPa`} />
            <SynopRow label={t("map-marker-synop-humidity")} value={`${humidity ?? 'b.d.'} %`} />
            <SynopRow label={t("map-marker-synop-wind")} value={`${wind ?? 'b.d.'} m/s`} />
            <SynopRow label={t("map-marker-synop-wind-direction")} value={`${windDirection ?? 'b.d.'}`} />
            <SynopRow label={t("map-marker-synop-precipitation")} value={`${precipitation ?? 'b.d.'} mm`} />
        </View>
    );

    return (
        <Animated.View
            pointerEvents="box-none"
            style={[
                styles.markerAnchor,
                { left: pct(position[1] / 10), top: pct((1000 - position[0]) / 10), transform: [{ scale: invScale ?? 1 }] },
            ]}
        >
            <Pressable style={styles.markerHit} hitSlop={8} onPress={() => setPopupOpen(true)}>
                {dotIcon}
            </Pressable>
            <Modal visible={popupOpen} transparent animationType="fade" onRequestClose={() => setPopupOpen(false)}>
                <Pressable style={styles.popupBackdrop} onPress={() => setPopupOpen(false)}>
                    <Pressable style={styles.popupCard} onPress={() => {}}>
                        <ScrollView showsVerticalScrollIndicator={false}>{popupContent}</ScrollView>
                    </Pressable>
                </Pressable>
            </Modal>
        </Animated.View>
    );
}

interface SynopPresentationProps {
    stations: SynopStation[];
    getPosition: (lat: number, lon: number) => [number, number];
    translateKey: Map<string, string>;
    invScale?: InvScale;
}

export const SynopPresentation: React.FC<SynopPresentationProps> = ({ stations, getPosition, translateKey, invScale }) => {
    return (
        <>
            {stations.map((item, index) => {
                if (item.latitudeGeo == null || item.longitudeGeo == null) return null;
                const mapPosition = getPosition(item.latitudeGeo, item.longitudeGeo);
                return <SynopMarker key={`synop-${item.stationId || index}`} item={item} position={mapPosition} translateKey={translateKey} invScale={invScale} />;
            })}
        </>
    );
};

const CACHE_TTL_MS = 5 * 60 * 1000;
let synopCache: SynopStation[] = [];
let synopTimeCache = 0;
let meteoCache: MeteoStation[] = [];
let meteoTimeCache = 0;
let hydroCache: HydroStation[] = [];
let hydroTimeCache = 0;

function isCacheFresh(savedAt: number): boolean {
    return Date.now() - savedAt < CACHE_TTL_MS;
}

export function useStations(dataType: DataType) {
    const [synopStations, setSynopStations] = useState<SynopStation[]>([]);
    const [meteoStations, setMeteoStations] = useState<MeteoStation[]>([]);
    const [hydroStations, setHydroStations] = useState<HydroStation[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    useEffect(() => {
        if (dataType === 'synop' && isCacheFresh(synopTimeCache)) {
            setSynopStations(synopCache);
            setLoading(false);
            return;
        }
        if (dataType === 'meteo' && isCacheFresh(meteoTimeCache)) {
            setMeteoStations(meteoCache);
            setLoading(false);
            return;
        }
        if (dataType === 'hydro' && isCacheFresh(hydroTimeCache)) {
            setHydroStations(hydroCache);
            setLoading(false);
            return;
        }
        setLoading(true);
        fetch(`${API_URL}/api/${dataType}/grouped`, { credentials: "include" })
            .then(res => {
                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`);
                }
                return res.json();
            })
            .then(data => {
                const rawList = flattenBackendResponse(data);
                if (dataType === 'synop') {
                    synopCache = rawList.map(normalizeSynopData);
                    synopTimeCache = Date.now();
                    setSynopStations(synopCache);
                } else if (dataType === 'meteo') {
                    meteoCache = rawList.map(normalizeMeteoData);
                    meteoTimeCache = Date.now();
                    setMeteoStations(meteoCache);
                } else if (dataType === 'hydro') {
                    hydroCache = rawList.map(normalizeHydroData);
                    hydroTimeCache = Date.now();
                    setHydroStations(hydroCache);
                }
                setLoading(false);
            })
            .catch(err => {
                console.error(`Błąd pobierania (${dataType}):`, err);
                if (dataType === 'synop') setSynopStations([]);
                else if (dataType === 'meteo') setMeteoStations([]);
                else if (dataType === 'hydro') setHydroStations([]);
                setLoading(false);
            });
    }, [dataType]);
    return { synopStations, meteoStations, hydroStations, loading };
}

export function useGeoData() {
    const [geoData, setGeoData] = useState<GeoJSON.FeatureCollection | null>(null);
    const [powiatGeoData, setPowiatGeoData] = useState<GeoJSON.FeatureCollection | null>(null);
    const [gminaGeoData] = useState<GeoJSON.FeatureCollection | null>(null);
    useEffect(() => {
        try {
            setGeoData(require('../assets/wojewodztwa.json') as GeoJSON.FeatureCollection);
        } catch (err) {
            console.error('Błąd pobierania granic województw:', err);
        }
    }, []);
    useEffect(() => {
        try {
            setPowiatGeoData(require('../assets/powiaty_teryt.json') as GeoJSON.FeatureCollection);
        } catch (err) {
            console.error('Błąd pobierania granic powiatów:', err);
        }
    }, []);
    return { geoData, powiatGeoData, gminaGeoData };
}

export function useDisplayedStations(dataType: DataType, synopStations: SynopStation[], meteoStations: MeteoStation[], hydroStations: HydroStation[]) {
    const displayedSynopStations = useMemo(() => filterCapitalStations(synopStations), [synopStations]);
    const displayedMeteoStations = useMemo(() => filterCapitalMeteo(meteoStations), [meteoStations]);
    const displayedHydroStations = useMemo(() => filterCapitalHydro(hydroStations), [hydroStations]);
    const allStations: StationData[] = dataType === 'synop'
        ? synopStations
        : dataType === 'meteo'
            ? meteoStations
            : hydroStations;
    const activeStations: StationData[] = dataType === 'synop'
        ? displayedSynopStations
        : dataType === 'meteo'
            ? displayedMeteoStations
            : displayedHydroStations;
    const stationCount = dataType === 'synop'
        ? synopStations.length
        : dataType === 'meteo'
            ? meteoStations.length
            : hydroStations.length;
    return { displayedSynopStations, displayedMeteoStations, displayedHydroStations, activeStations, allStations, stationCount };
}

interface UseProvinceModalParams {
    dataType: DataType;
    geoData: GeoJSON.FeatureCollection | null;
    powiatGeoData: GeoJSON.FeatureCollection | null;
    gminaGeoData: GeoJSON.FeatureCollection | null;
    allStations: StationData[];
    activeStations: StationData[];
}

export function useProvinceModal({ dataType, geoData, powiatGeoData, gminaGeoData, allStations, activeStations }: UseProvinceModalParams) {
    const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [selectedPowiat, setSelectedPowiat] = useState<string | null>(null);
    const handleSelectProvince = (provinceName: string) => {
        setSelectedProvince(provinceName);
        setSelectedPowiat(null);
        setIsModalOpen(true);
    };
    const provinceInfo = selectedProvince ? POWIAT_MAPS[selectedProvince.toLowerCase()] : undefined;
    const openStation = useCallback((station: StationData): boolean => {
        const lat = station.latitudeGeo;
        const lng = station.longitudeGeo;
        if (lat == null || lng == null) return false;

        const powiatFeature = powiatGeoData?.features.find(
            f => f.geometry && pointInGeometry(lng, lat, f.geometry)
        );
        const rawCode = powiatFeature?.properties?.code;
        const code = rawCode != null ? String(rawCode) : null;
        const powiatCode = code && POWIAT_DETAIL_MAPS[code] ? code : null;

        let provinceName: string | null = null;
        if (code) {
            provinceName = Object.entries(WOJ_TERYT).find(([, teryt]) => code.startsWith(teryt))?.[0] ?? null;
        }
        if (!provinceName) {
            const provinceFeature = geoData?.features.find(
                f => f.geometry && pointInGeometry(lng, lat, f.geometry)
            );
            const rawName: string | undefined = provinceFeature?.properties?.nazwa;
            provinceName = rawName ? rawName.toLowerCase() : null;
        }
        if (!provinceName || !POWIAT_MAPS[provinceName]) return false;

        setSelectedProvince(provinceName);
        setSelectedPowiat(powiatCode);
        setIsModalOpen(true);
        return true;
    }, [geoData, powiatGeoData]);
    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedPowiat(null);
    };
    const provinceStations = useMemo(
        () => (selectedProvince ? stationsInProvince(allStations, geoData, selectedProvince) : []),
        [allStations, geoData, selectedProvince]
    );
    const findProvinceGeometry = (provinceGeo: string | null,
        data: GeoJSON.FeatureCollection | null) => {
        if (!provinceGeo) return undefined;
        if (!data) return undefined;

        const target = provinceGeo.toLowerCase();
        const foundFeature = data.features.find(f => f.properties?.nazwa?.toLowerCase() === target);

        return foundFeature?.geometry;
    };
    const provinceGeometry = findProvinceGeometry(selectedProvince, geoData);
    const provinceCode = selectedProvince ? WOJ_TERYT[selectedProvince.toLowerCase()] : undefined;
    const provincePowiatFeatures = useMemo(() => {
        if (!provinceCode || !powiatGeoData?.features) return [];
        return powiatGeoData?.features.filter(f => String(f.properties?.code ?? "").startsWith(provinceCode));
    }, [provinceCode, powiatGeoData]);
    const preferKeys = useMemo(() => new Set(activeStations.map(stationKey)), [activeStations]);
    const provinceStationsShown = useMemo(
        () => pickOnePerPowiat(provinceStations, provincePowiatFeatures, preferKeys),
        [provinceStations, provincePowiatFeatures, preferKeys]
    );
    const powiatInfo = selectedPowiat ? POWIAT_DETAIL_MAPS[selectedPowiat] : undefined;
    const findPowiatGeometry = (powiatCode: string | null, data: GeoJSON.FeatureCollection | null) => {
        if (!powiatCode) return undefined;
        if (!data?.features) return undefined;

        const foundFeature = data.features.find(f => {
            const code = f.properties?.code;
            return code != null && String(code) === String(powiatCode);
        });

        return foundFeature?.geometry;
    };
    const powiatGeometry = findPowiatGeometry(selectedPowiat, powiatGeoData);
    const powiatAlertFeatures = useMemo<GeoJSON.Feature[]>(() => {
        if (!selectedPowiat) return [];
        const gminas = (gminaGeoData?.features ?? []).filter(
            f => String(f.properties?.code ?? "").startsWith(selectedPowiat)
        );
        if (gminas.length > 0) return gminas;
        if (!powiatGeometry) return [];
        return [{ type: 'Feature', properties: { code: selectedPowiat }, geometry: powiatGeometry }];
    }, [selectedPowiat, gminaGeoData, powiatGeometry]);
    const powiatStations = stationsInGeometry(allStations, powiatGeometry);
    const modalTitle = (() => {
        if (!selectedProvince) {
            return '';
        }

        if (selectedPowiat && powiatInfo) {
            return `${powiatLabel(powiatInfo)} (woj. ${capitalizeWoj(selectedProvince)}) – ${powiatStations.length} stacji ${dataType.toUpperCase()}`;
        }

        return `Województwo ${capitalizeWoj(selectedProvince)}`;
    })();
    return {
        selectedProvince,
        selectedPowiat,
        setSelectedPowiat,
        isModalOpen,
        handleSelectProvince,
        openStation,
        closeModal,
        provinceInfo,
        provinceGeometry,
        provincePowiatFeatures,
        provinceStationsShown,
        powiatInfo,
        powiatGeometry,
        powiatAlertFeatures,
        powiatStations,
        modalTitle,
    };
}

export function useMapFit(mapRef: RefObject<MapHandle | null>, loading: boolean) {
    useEffect(() => {
        const map = mapRef.current;
        if (!map) return;

        const raf = requestAnimationFrame(() => {
            map.fitBounds();
        });

        return () => cancelAnimationFrame(raf);
    }, [loading]);
}

function ShapeLabel({ x, y, text }: { x: number; y: number; text: string }) {
    return (
        <>
            <SvgText x={x} y={y} fontSize={26} fontWeight="bold" textAnchor="middle" fill="none" stroke="#ffffff" strokeWidth={6}>{text}</SvgText>
            <SvgText x={x} y={y} fontSize={26} fontWeight="bold" textAnchor="middle" fill="#111111">{text}</SvgText>
        </>
    );
}

export function VoivodeshipsLayer({ geoData, onSelect }: { geoData: GeoJSON.FeatureCollection | null; onSelect: (rawName: string) => void }) {
    const [pressed, setPressed] = useState<number | null>(null);

    const shapes = useMemo(
        () =>
            (geoData?.features ?? []).map((feature) => ({
                rawName: ((feature.properties as any)?.nazwa ?? '') as string,
                d: geometryToPath(feature.geometry, coordsToLatLng),
                center: geometryCenter(feature.geometry, coordsToLatLng),
            })),
        [geoData]
    );

    if (!geoData) return null;

    return (
        <G>
            {shapes.map((s, i) => (
                <Path
                    key={`woj-${i}`}
                    d={s.d}
                    fillRule="evenodd"
                    {...(pressed === i ? HOVER_STYLE : DEFAULT_STYLE)}
                    onPressIn={() => setPressed(i)}
                    onPressOut={() => setPressed(null)}
                    onPress={() => onSelect(s.rawName)}
                />
            ))}
            {pressed !== null && shapes[pressed] && (
                <ShapeLabel x={shapes[pressed].center.x} y={shapes[pressed].center.y} text={capitalizeWoj(shapes[pressed].rawName)} />
            )}
        </G>
    );
}

export function PowiatsLayer({ features, info, onSelect, translateKey }: {
    features: GeoJSON.Feature[];
    info: GeoRect;
    onSelect: (code: string) => void;
    translateKey: Map<string, string>;
}) {
    const [pressed, setPressed] = useState<number | null>(null);
    const toLatLng = useMemo(() => (coords: number[]): LatLng => {
        const [lng, lat] = coords;
        const y = ((lat - info.minLat) / (info.maxLat - info.minLat)) * 1000;
        const x = ((lng - info.minLng) / (info.maxLng - info.minLng)) * 1000;
        return { lat: y, lng: x };
    }, [info]);

    const shapes = useMemo(
        () =>
            features.map((feature) => {
                const code: string = (feature.properties as any)?.code ?? '';
                const detail = POWIAT_DETAIL_MAPS[code];
                const fallbackName: string = (feature.properties as any)?.name ?? '';
                const originalLabel = detail ? powiatLabel(detail) : fallbackName;
                const prefix = `${translateKey.get("map-country") || "Powiat"} `;
                return {
                    code,
                    hasDetail: !!detail,
                    label: originalLabel.replace(/^Powiat\s+/i, prefix),
                    d: geometryToPath(feature.geometry, toLatLng),
                    center: geometryCenter(feature.geometry, toLatLng),
                };
            }),
        [features, toLatLng, translateKey]
    );

    if (features.length === 0) return null;

    return (
        <G>
            {shapes.map((s, i) => (
                <Path
                    key={`powiat-${s.code || i}`}
                    d={s.d}
                    fillRule="evenodd"
                    {...(pressed === i ? HOVER_STYLE : DEFAULT_STYLE)}
                    onPressIn={() => setPressed(i)}
                    onPressOut={() => setPressed(null)}
                    onPress={() => {
                        if (s.hasDetail) onSelect(s.code);
                    }}
                />
            ))}
            {pressed !== null && shapes[pressed] && (
                <ShapeLabel x={shapes[pressed].center.x} y={shapes[pressed].center.y} text={shapes[pressed].label} />
            )}
        </G>
    );
}

export function OutsideShapeCloser({ geo, aspect, geometry, onClose, width = 0, height = 0 }: {
    geo: GeoRect;
    aspect: number;
    geometry?: GeoJSON.Geometry;
    onClose: () => void;
    width?: number;
    height?: number;
}) {
    return (
        <Rect
            x={0}
            y={0}
            width={MAP_HEIGHT * aspect}
            height={MAP_HEIGHT}
            fill="rgba(255,255,255,0.01)"
            onPress={(e: GestureResponderEvent) => {
                if (!geometry || width <= 0 || height <= 0) return;
                const px = e.nativeEvent.locationX;
                const py = e.nativeEvent.locationY;
                const y = (1 - py / height) * 1000;
                const lat = geo.minLat + (y / 1000) * (geo.maxLat - geo.minLat);
                const lng = geo.minLng + (px / width) * (geo.maxLng - geo.minLng);
                if (!pointInGeometry(lng, lat, geometry)) onClose();
            }}
        />
    );
}

interface ZoomableViewProps {
    width: number;
    height: number;
    maxScale?: number;
    children: (invScale: InvScale) => ReactNode;
}

const ZoomableView = forwardRef<MapHandle, ZoomableViewProps>(({ width, height, maxScale = 8, children }, ref) => {
    const scale = useRef(new Animated.Value(1)).current;
    const tx = useRef(new Animated.Value(0)).current;
    const ty = useRef(new Animated.Value(0)).current;
    const invScale = useRef(Animated.divide(new Animated.Value(1), scale)).current;
    const current = useRef({ scale: 1, tx: 0, ty: 0 });
    const start = useRef({ scale: 1, tx: 0, ty: 0, n: 0, dist: 0, cx: 0, cy: 0 });
    const size = useRef({ width, height });
    const maxRef = useRef(maxScale);
    size.current = { width, height };
    maxRef.current = maxScale;

    const apply = (s: number, x: number, y: number) => {
        const limX = ((s - 1) * size.current.width) / 2;
        const limY = ((s - 1) * size.current.height) / 2;
        const nx = Math.max(-limX, Math.min(limX, x));
        const ny = Math.max(-limY, Math.min(limY, y));
        current.current = { scale: s, tx: nx, ty: ny };
        scale.setValue(s);
        tx.setValue(nx);
        ty.setValue(ny);
    };

    const measure = (touches: readonly NativeTouchEvent[]) => {
        const n = touches.length;
        if (n === 0) return { n: 0, dist: 0, cx: 0, cy: 0 };
        const cx = touches.reduce((a, t) => a + t.pageX, 0) / n;
        const cy = touches.reduce((a, t) => a + t.pageY, 0) / n;
        const dist = n > 1 ? Math.hypot(touches[0].pageX - touches[1].pageX, touches[0].pageY - touches[1].pageY) : 0;
        return { n, dist, cx, cy };
    };

    const responder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => false,
            onMoveShouldSetPanResponderCapture: (e, g) =>
                e.nativeEvent.touches.length >= 2 ||
                (current.current.scale > 1.001 && (Math.abs(g.dx) > 6 || Math.abs(g.dy) > 6)),
            onPanResponderGrant: (e) => {
                start.current = { ...current.current, ...measure(e.nativeEvent.touches) };
            },
            onPanResponderMove: (e) => {
                const touches = e.nativeEvent.touches;
                if (touches.length !== start.current.n) {
                    start.current = { ...current.current, ...measure(touches) };
                    return;
                }
                const m = measure(touches);
                let s = current.current.scale;
                if (m.n >= 2 && start.current.dist > 0) {
                    s = Math.max(1, Math.min(maxRef.current, start.current.scale * (m.dist / start.current.dist)));
                }
                apply(s, start.current.tx + (m.cx - start.current.cx), start.current.ty + (m.cy - start.current.cy));
            },
            onPanResponderTerminationRequest: () => false,
        })
    ).current;

    useImperativeHandle(ref, () => ({ fitBounds: () => apply(1, 0, 0) }), []);

    return (
        <View style={{ width, height, overflow: 'hidden' }} {...responder.panHandlers}>
            <Animated.View style={{ width, height, transform: [{ translateX: tx }, { translateY: ty }, { scale }] }}>
                {children(invScale)}
            </Animated.View>
        </View>
    );
});

function MapCanvas({ source, width, height, aspect = 1, layers, markers }: {
    source: ImageSourcePropType;
    width: number;
    height: number;
    aspect?: number;
    layers?: ReactNode;
    markers?: ReactNode;
}) {
    return (
        <View style={{ width, height }}>
            <Image source={source} style={{ position: 'absolute', left: 0, top: 0, width, height }} resizeMode="stretch" />
            <Svg width={width} height={height} viewBox={`0 0 ${MAP_WIDTH * aspect} ${MAP_HEIGHT}`} style={StyleSheet.absoluteFill}>
                {layers}
            </Svg>
            <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                {markers}
            </View>
        </View>
    );
}

export function DataTypeMenu({ dataType, synopCount, meteoCount, hydroCount, onChange, translateKey, themeManager }: {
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

    const items: Array<{ type: DataType; color: string; label: string | undefined; count: number }> = [
        { type: 'synop', color: '#1a237e', label: translateKey.get("map-data-type-menu-synoptic-type"), count: synopCount },
        { type: 'meteo', color: '#2e7d32', label: translateKey.get("map-data-type-menu-meteo-type"), count: meteoCount },
        { type: 'hydro', color: '#777e1a', label: translateKey.get("map-data-type-menu-hydrologic-type"), count: hydroCount },
    ];

    return (
        <View style={[styles.menu, { backgroundColor: bgSecondary, borderTopColor: borderPrimary }]}>
            <Text style={[styles.menuTitle, { color: textPrimary }]}>{translateKey.get("map-data-type-menu-data-type")}</Text>
            <View style={styles.menuRow}>
                {items.map((item) => {
                    const active = dataType === item.type;
                    return (
                        <Pressable
                            key={item.type}
                            onPress={() => onChange(item.type)}
                            style={[
                                styles.menuButton,
                                { backgroundColor: active ? item.color : bgPressed },
                                active && styles.menuButtonActive,
                            ]}
                        >
                            <Text
                                numberOfLines={2}
                                style={[styles.menuButtonText, { color: active ? '#ffffff' : textInactive, fontWeight: active ? 'bold' : 'normal' }]}
                            >
                                {item.label} ({item.count})
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}

interface CityScanProps {
    dataType: DataType;
    stationData: StationData[];
    onSelectStation: (station: StationData) => void;
    translateKey: Map<string, string>;
    themeManager: Map<string, string>;
}

export function CityScan({ dataType, stationData, onSelectStation, translateKey, themeManager }: CityScanProps) {
    const [query, setQuery] = useState('');
    const [focused, setFocused] = useState(false);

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
        setFocused(false);
        Keyboard.dismiss();
        onSelectStation(station);
    };

    return (
        <View style={styles.search} pointerEvents="box-none">
            <TextInput
                style={[styles.searchInput, { backgroundColor: bgPrimary, color: textPrimary, borderColor: borderStrong }]}
                value={query}
                onChangeText={setQuery}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                placeholder={translateKey.get("search-station-placeholder")}
                placeholderTextColor={textSecondary}
                accessibilityLabel={translateKey.get("search-station-placeholder")}
                returnKeyType="search"
                autoCorrect={false}
                clearButtonMode="while-editing"
            />
            {focused && query.trim() !== '' && (
                <View style={[styles.searchList, { backgroundColor: mapCard, borderColor: borderPrimary }]}>
                    {filterStation.length === 0 ? (
                        <Text style={[styles.searchEmpty, { color: textSecondary }]}>{translateKey.get("search-empty")}</Text>
                    ) : (
                        <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled>
                            {filterStation.map((s, i) => {
                                const name = 'station' in s ? s.station : s.stationName;
                                return (
                                    <Pressable
                                        key={`${name}-${i}`}
                                        onPress={() => handlePick(s, name)}
                                        style={({ pressed }) => [
                                            styles.searchItem,
                                            { borderBottomColor: borderPrimary },
                                            i === filterStation.length - 1 && { borderBottomWidth: 0 },
                                            pressed && { backgroundColor: bgPressed },
                                        ]}
                                    >
                                        <Text style={[styles.searchItemText, { color: textPrimary }]}>{name}</Text>
                                    </Pressable>
                                );
                            })}
                        </ScrollView>
                    )}
                </View>
            )}
        </View>
    );
}

export function ModalMap({ imageUrl, geo, aspect = 1, stations, dataType, geometry, onClose, overlay, translateKey, themeManager }: {
    imageUrl: string | number;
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
    const H = MAP_HEIGHT;
    const W = MAP_HEIGHT * aspect;
    const [box, setBox] = useState({ w: 0, h: 0 });

    const mapCard = themeManager?.get('theme-map-card') ?? '#ffffff';

    const availW = Math.max(0, box.w - MODAL_FIT_PADDING[0] * 2);
    const availH = Math.max(0, box.h - MODAL_FIT_PADDING[1] * 2);
    const unit = Math.min(availW / W, availH / H);
    const width = W * unit;
    const height = H * unit;

    const toXY = (lat: number, lng: number): [number, number] => {
        const y = ((lat - geo.minLat) / (geo.maxLat - geo.minLat)) * 1000;
        const x = ((lng - geo.minLng) / (geo.maxLng - geo.minLng)) * 1000;
        return [y, x];
    };

    return (
        <View
            style={styles.modalMapBox}
            onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
            onStartShouldSetResponder={() => true}
        >
            {width > 0 && height > 0 && (
                <ZoomableView width={width} height={height} maxScale={6}>
                    {(invScale) => (
                        <MapCanvas
                            source={assetSource(imageUrl)}
                            width={width}
                            height={height}
                            aspect={aspect}
                            layers={
                                <>
                                    <OutsideShapeCloser geo={geo} aspect={aspect} geometry={geometry} onClose={onClose} width={width} height={height} />
                                    {overlay}
                                </>
                            }
                            markers={stations.map((item, index) => {
                                if (item.latitudeGeo == null || item.longitudeGeo == null) return null;
                                const pos = toXY(item.latitudeGeo, item.longitudeGeo);
                                if (dataType === 'synop') {
                                    const s = item as SynopStation;
                                    return <SynopMarker key={`synop-${s.stationId || index}`} item={s} position={pos} translateKey={translateKey} invScale={invScale} />;
                                }
                                if (dataType === 'meteo') {
                                    const m = item as MeteoStation;
                                    return <MeteoMarker key={`meteo-${m.stationCode || index}`} item={m} position={pos} translateKey={translateKey} invScale={invScale} />;
                                }
                                if (dataType === 'hydro') {
                                    const h = item as HydroStation;
                                    return <HydroMarker key={`hydro-${h.stationCode || index}`} item={h} position={pos} translateKey={translateKey} invScale={invScale} />;
                                }
                                return null;
                            })}
                        />
                    )}
                </ZoomableView>
            )}
        </View>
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

export function MainMap({ dataType, loading, isModalOpen, geoData, displayedSynop, displayedMeteo, displayedHydro, powiatGeoData, alertLevels, onSelectProvince, translateKey, themeManager }: MainMapProps) {
    const mapRef = useRef<MapHandle | null>(null);
    const [box, setBox] = useState({ w: 0, h: 0 });

    useMapFit(mapRef, loading);

    const mapBg = themeManager?.get('theme-bg-primary') ?? '#ffffff';
    const mapFrame = themeManager?.get('theme-bg-primary') ?? '#ffffff';
    const mapDim = themeManager?.get('theme-map-dim') ?? 'rgba(0,0,0,0.35)';
    const mapCard = themeManager?.get('theme-map-card') ?? '#ffffff';
    const mapTitleSynop = themeManager?.get('theme-map-title-synop') ?? '#1a237e';
    const mapTitleMeteo = themeManager?.get('theme-map-title-meteo') ?? '#2e7d32';
    const mapImage = resolveMapImage(themeManager, dataType);

    const side = Math.max(0, Math.min(box.w, box.h) - PAGE_GAP * 2);

    return (
        <View
            style={[styles.mainBox, { backgroundColor: mapBg }]}
            onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
        >
            {side > 0 && (
                <View style={[styles.mainFrame, { width: side, height: side, backgroundColor: mapFrame }]}>
                    <ZoomableView ref={mapRef} width={side} height={side} maxScale={8}>
                        {(invScale) => (
                            <MapCanvas
                                source={mapImage}
                                width={side}
                                height={side}
                                layers={
                                    <>
                                        <VoivodeshipsLayer geoData={geoData} onSelect={onSelectProvince} />
                                    </>
                                }
                                markers={
                                    dataType === 'synop' ? (
                                        <SynopPresentation
                                            stations={displayedSynop}
                                            getPosition={parseGpsToMapCoords}
                                            translateKey={translateKey}
                                            invScale={invScale}
                                        />
                                    ) : dataType === 'meteo' ? (
                                        <MeteoPresentation
                                            stations={displayedMeteo}
                                            getPosition={parseGpsToMapCoords}
                                            translateKey={translateKey}
                                            invScale={invScale}
                                        />
                                    ) : (
                                        <HydroPresentation
                                            stations={displayedHydro}
                                            getPosition={parseGpsToMapCoords}
                                            translateKey={translateKey}
                                            invScale={invScale}
                                        />
                                    )
                                }
                            />
                        )}
                    </ZoomableView>

                    {isModalOpen && <View style={[styles.dim, { backgroundColor: mapDim }]} pointerEvents="none" />}

                    {loading && (
                        <View style={[styles.loadingChip, { backgroundColor: mapCard }]} pointerEvents="none">
                            <Text style={[styles.loadingText, { color: dataType === 'synop' ? mapTitleSynop : mapTitleMeteo }]}>
                                {translateKey.get("map-loading-stations")}
                                ({dataType === 'synop' ? 'Synop' : dataType === 'meteo' ? 'Meteo' : 'Hydro'})...
                            </Text>
                        </View>
                    )}
                </View>
            )}
        </View>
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
    const mapCard = themeManager?.get('theme-map-card') ?? '#ffffff';
    const mapTitleSynop = themeManager?.get('theme-map-title-synop') ?? '#1a237e';
    const mapTitleMeteo = themeManager?.get('theme-map-title-meteo') ?? '#2e7d32';
    const overlay = themeManager?.get('theme-bg-overlay') ?? 'rgba(0,0,0,0.45)';

    return (
        <Pressable onPress={onClose} style={[styles.modalBackdrop, { backgroundColor: overlay }]}>
            <SafeAreaView style={styles.modalSafe} pointerEvents="box-none">
                <Pressable onPress={() => {}} style={[styles.modalCard, { backgroundColor: mapCard }]}>
                    <View style={styles.modalHeader}>
                        <Text style={[styles.modalTitle, { color: dataType === 'synop' ? mapTitleSynop : mapTitleMeteo }]} numberOfLines={2}>
                            {modalTitle}
                        </Text>
                        <Pressable
                            onPress={onClose}
                            accessibilityLabel="Zamknij"
                            hitSlop={8}
                            style={styles.modalClose}
                        >
                            <Text style={styles.modalCloseText}>×</Text>
                        </Pressable>
                    </View>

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
                                    <PowiatsLayer features={provincePowiatFeatures} info={provinceInfo} onSelect={onSelectPowiat} translateKey={translateKey} />
                                </>
                            }
                            translateKey={translateKey}
                            themeManager={themeManager}
                        />
                    ) : (
                        <Text style={{ color: mapTitleSynop }}>Brak mapy powiatów dla tego województwa.</Text>
                    )}
                </Pressable>
            </SafeAreaView>
        </Pressable>
    );
}

type MapProps = {
    translateKey: Map<string, string>;
    meteoCollector: MeteoAllertDataProps[];
    themeManager: Map<string, string>;
}

export default function MapView({ translateKey, meteoCollector, themeManager }: MapProps) {
    const [dataType, setDataType] = useState<DataType>('synop');

    const bgPrimary = themeManager?.get('theme-bg-primary') ?? '#ffffff';

    const { synopStations, meteoStations, hydroStations, loading } = useStations(dataType);
    const { geoData, powiatGeoData, gminaGeoData } = useGeoData();
    const alertLevels = useMemo<AlertLevelMap>(
        () => (dataType === 'hydro' ? new Map() : buildAlertLevelMap(meteoCollector)),
        [dataType, meteoCollector]
    );
    const { displayedSynopStations, displayedMeteoStations, displayedHydroStations, activeStations, allStations } = useDisplayedStations(
        dataType, synopStations, meteoStations, hydroStations
    );
    const modal = useProvinceModal({ dataType, geoData, powiatGeoData, gminaGeoData, allStations, activeStations });

    return (
        <SafeAreaView style={[styles.root, { backgroundColor: bgPrimary }]}>
            <View style={styles.rootInner}>
                <View style={styles.mapArea}>
                    <MainMap
                        dataType={dataType}
                        loading={loading}
                        isModalOpen={modal.isModalOpen}
                        geoData={geoData}
                        displayedSynop={displayedSynopStations}
                        displayedMeteo={displayedMeteoStations}
                        displayedHydro={displayedHydroStations}
                        powiatGeoData={powiatGeoData}
                        alertLevels={alertLevels}
                        onSelectProvince={modal.handleSelectProvince}
                        translateKey={translateKey}
                        themeManager={themeManager}
                    />
                </View>
                <DataTypeMenu
                    dataType={dataType}
                    synopCount={synopStations.length}
                    meteoCount={meteoStations.length}
                    hydroCount={hydroStations.length}
                    onChange={setDataType}
                    translateKey={translateKey}
                    themeManager={themeManager}
                />

                {modal.isModalOpen && modal.selectedProvince && (
                    <ProvinceModal
                        dataType={dataType}
                        selectedProvince={modal.selectedProvince}
                        selectedPowiat={modal.selectedPowiat}
                        modalTitle={modal.modalTitle}
                        provinceInfo={modal.provinceInfo}
                        provinceGeometry={modal.provinceGeometry}
                        provincePowiatFeatures={modal.provincePowiatFeatures}
                        provinceStationsShown={modal.provinceStationsShown}
                        powiatInfo={modal.powiatInfo}
                        powiatGeometry={modal.powiatGeometry}
                        powiatAlertFeatures={modal.powiatAlertFeatures}
                        alertLevels={alertLevels}
                        powiatStations={modal.powiatStations}
                        onSelectPowiat={modal.setSelectedPowiat}
                        onClose={modal.closeModal}
                        translateKey={translateKey}
                        themeManager={themeManager}
                    />
                )}
                <CityScan
                    dataType={dataType}
                    stationData={allStations}
                    onSelectStation={modal.openStation}
                    translateKey={translateKey}
                    themeManager={themeManager}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    rootInner: {
        flex: 1,
        marginTop: APP_HEADER_HEIGHT,
        marginBottom: APP_NAV_HEIGHT,
    },
    mapArea: {
        flex: 1,
    },
    mainBox: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 56,
    },
    mainFrame: {
        borderRadius: 8,
        overflow: 'hidden',
    },
    dim: {
        ...StyleSheet.absoluteFill,
    },
    loadingChip: {
        position: 'absolute',
        top: 12,
        alignSelf: 'center',
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 16,
        elevation: 3,
    },
    loadingText: {
        fontSize: 14,
        fontWeight: '600',
    },
    menu: {
        minHeight: BOTTOM_MENU_HEIGHT,
        paddingHorizontal: 12,
        paddingTop: 8,
        paddingBottom: 12,
        borderTopWidth: 1,
    },
    menuTitle: {
        fontWeight: '600',
        fontSize: 12,
        textAlign: 'center',
        marginBottom: 6,
    },
    menuRow: {
        flexDirection: 'row',
        gap: 8,
    },
    menuButton: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 8,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    menuButtonActive: {
        elevation: 3,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 },
    },
    menuButtonText: {
        fontSize: 12,
        textAlign: 'center',
    },
    search: {
        position: 'absolute',
        top: 8,
        left: PAGE_GAP,
        right: PAGE_GAP,
        zIndex: 1200,
        elevation: 8,
    },
    searchInput: {
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 8,
        borderWidth: 1,
        fontSize: 14,
    },
    searchList: {
        marginTop: 6,
        maxHeight: 260,
        borderWidth: 1,
        borderRadius: 8,
        elevation: 6,
        shadowColor: '#000',
        shadowOpacity: 0.12,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
    },
    searchEmpty: {
        paddingVertical: 10,
        paddingHorizontal: 12,
        fontSize: 13,
    },
    searchItem: {
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderBottomWidth: 1,
    },
    searchItemText: {
        fontSize: 14,
    },
    modalBackdrop: {
        ...StyleSheet.absoluteFill,
        zIndex: 2000,
        elevation: 8,
    },
    modalSafe: {
        flex: 1,
    },
    modalCard: {
        flex: 1,
        marginHorizontal: 8,
        marginTop: 64,
        marginBottom: 8,
        paddingHorizontal: 8,
        paddingTop: 10,
        paddingBottom: 8,
        borderRadius: 14,
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 4,
        marginBottom: 8,
    },
    modalTitle: {
        flex: 1,
        fontSize: 16,
        fontWeight: '700',
    },
    modalClose: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(0,0,0,0.35)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalCloseText: {
        color: '#ffffff',
        fontSize: 20,
        lineHeight: 22,
    },
    modalMapBox: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    markerAnchor: {
        position: 'absolute',
        width: 28,
        height: 28,
        marginLeft: -14,
        marginTop: -14,
    },
    markerHit: {
        width: 28,
        height: 28,
        alignItems: 'center',
        justifyContent: 'center',
    },
    synopDot: {
        width: 13,
        height: 13,
        borderRadius: 7,
        backgroundColor: '#1a237e',
        borderWidth: 2,
        borderColor: '#ffffff',
        elevation: 3,
        shadowColor: '#000',
        shadowOpacity: 0.5,
        shadowRadius: 2,
        shadowOffset: { width: 0, height: 0 },
    },
    synopLabelBox: {
        position: 'absolute',
        top: 24,
        left: -66,
        width: 160,
        alignItems: 'center',
    },
    synopLabelName: {
        fontSize: 12,
        fontWeight: '600',
        color: '#000000',
        textShadowColor: '#ffffff',
        textShadowRadius: 3,
        textShadowOffset: { width: 0, height: 0 },
    },
    synopLabelValue: {
        fontSize: 12,
        fontWeight: '700',
        color: '#1a237e',
        textShadowColor: '#ffffff',
        textShadowRadius: 3,
        textShadowOffset: { width: 0, height: 0 },
    },
    popupBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    popupCard: {
        width: '88%',
        maxWidth: 380,
        maxHeight: '80%',
        backgroundColor: '#ffffff',
        borderRadius: 14,
        padding: 16,
    },
    popupHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    popupTitle: {
        flex: 1,
        color: '#1a237e',
        fontSize: 16,
        fontWeight: '700',
    },
    popupBadge: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#1a237e',
        backgroundColor: '#e8eaf6',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        overflow: 'hidden',
        marginLeft: 8,
    },
    popupMeta: {
        fontSize: 12,
        color: '#666666',
        marginVertical: 2,
    },
    popupDivider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: '#cfcfcf',
        marginVertical: 8,
    },
    popupValue: {
        fontSize: 14,
        color: '#222222',
        marginTop: 4,
    },
    popupBold: {
        fontWeight: '700',
    },
});