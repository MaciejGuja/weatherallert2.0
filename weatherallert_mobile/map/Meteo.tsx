import React, { useMemo, useState } from 'react';
import { Animated, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export interface MeteoStation {
    stationCode: string | null;
    stationName: string;
    province: string | null;
    country: string | null;
    latitudeGeo: number | null;
    longitudeGeo: number | null;
    stationEstablishmentYear: string | null;
    heightAboveSeaLevel: string | null;
    groundTemperature: number | null;
    groundTemperatureDate: string | null;
    airTemperature: number | null;
    airTemperatureDate: string | null;
    windDirection: number | null;
    windDirectionDate: string | null;
    windAverageSpeed: number | null;
    windAverageSpeedDate: string | null;
    windMaximumSpeed: number | null;
    windMaximumSpeedDate: string | null;
    relativeHumidity: number | null;
    relativeHumidityDate: string | null;
    windGust10min: number | null;
    windGust10minDate: string | null;
    precipitation10min: string | null;
    precipitation10minDate: string | null;
}

type InvScale = Animated.AnimatedInterpolation<number>;

const pct = (v: number) => `${v}%` as `${number}%`;

export function normalizeMeteoData(item: any): MeteoStation {
    const parseNum = (v: any): number | null => {
        if (v === null || v === undefined || v === '') return null;
        const n = typeof v === 'number' ? v : parseFloat(String(v));
        return Number.isNaN(n) ? null : n;
    };

    return {
        stationCode: item.stationCode ?? null,
        stationName: item.stationName ?? 'Nieznana stacja',
        province: item.province ?? null,
        country: item.country ?? null,
        latitudeGeo: parseNum(item.lat),
        longitudeGeo: parseNum(item.lon),
        stationEstablishmentYear: item.stationEstablishmentYear ?? null,
        heightAboveSeaLevel: item.heightAboveSeaLevel ?? null,
        groundTemperature: item.groundTemperature ?? null,
        groundTemperatureDate: item.groundTemperatureDate ?? null,
        airTemperature: item.airTemperature ?? null,
        airTemperatureDate: item.airTemperatureDate ?? null,
        windDirection: item.windDirection ?? null,
        windDirectionDate: item.windDirectionDate ?? null,
        windAverageSpeed: item.windAverageSpeed ?? null,
        windAverageSpeedDate: item.windAverageSpeedDate ?? null,
        windMaximumSpeed: item.windMaximumSpeed ?? null,
        windMaximumSpeedDate: item.windMaximumSpeedDate ?? null,
        relativeHumidity: item.relativeHumidity ?? null,
        relativeHumidityDate: item.relativeHumidityDate ?? null,
        windGust10min: item.windGust10min ?? null,
        windGust10minDate: item.windGust10minDate ?? null,
        precipitation10min: item.precipitation10min ?? null,
        precipitation10minDate: item.precipitation10minDate ?? null,
    };
}

function makeMeteoDotIcon(label: string, temp?: number | null): React.ReactElement {
    const tempText = temp !== undefined && temp !== null ? `${temp}°C` : '';

    return (
        <>
            <View style={styles.dot} />
            <View style={styles.labelBox} pointerEvents="none">
                <Text style={styles.labelName} numberOfLines={1}>{label}</Text>
                {tempText !== '' && <Text style={styles.labelValue}>{tempText}</Text>}
            </View>
        </>
    );
}

function MeteoMeta({ text }: { text: string }) {
    return <Text style={styles.meta}>{text}</Text>;
}

function MeteoRow({ label, value, date, stamp }: { label: string; value: string; date?: string | null; stamp: string }) {
    return (
        <View>
            <Text style={styles.value}>
                <Text style={styles.bold}>{label}</Text> {value}
            </Text>
            {!!date && <Text style={styles.stamp}>{stamp} {date}</Text>}
        </View>
    );
}

type MeteoMarkerProps = {
    item: MeteoStation;
    position: [number, number];
    translateKey: Map<string, string>;
    invScale?: InvScale;
}

export function MeteoMarker({ item, position, translateKey, invScale }: MeteoMarkerProps) {
    const [popupOpen, setPopupOpen] = useState(false);

    const name = item.stationName;
    const temp = item.airTemperature;
    const t = (key: string) => translateKey.get(key) ?? '';
    const stamp = t("map-marker-measure");

    const dotIcon = useMemo(() => makeMeteoDotIcon(name, temp), [name, temp, translateKey]);

    const popupContent = (
        <View>
            <View style={styles.header}>
                <Text style={styles.title}>{name}</Text>
                <Text style={styles.badge}>METEO</Text>
            </View>
            {!!item.stationCode && <MeteoMeta text={`${t("map-marker-meteo-station-code")} ${item.stationCode}`} />}
            {!!item.province && <MeteoMeta text={`${t("map-marker-meteo-province")} ${item.province}`} />}
            {!!item.country && <MeteoMeta text={`${t("map-marker-meteo-county")} ${item.country}`} />}
            {!!item.stationEstablishmentYear && <MeteoMeta text={`${t("map-marker-meteo-established-year")} ${item.stationEstablishmentYear}`} />}
            {!!item.heightAboveSeaLevel && <MeteoMeta text={`${t("map-marker-meteo-height-amn")} ${item.heightAboveSeaLevel} m`} />}
            <View style={styles.divider} />

            <MeteoRow label={t("map-marker-weather-temperature")} value={`${item.airTemperature ?? 'b.d.'} °C`} date={item.airTemperatureDate} stamp={stamp} />
            <MeteoRow label={t("map-marker-ground-temperature")} value={`${item.groundTemperature ?? 'b.d.'} °C`} date={item.groundTemperatureDate} stamp={stamp} />
            <MeteoRow label={t("map-marker-wind-avg-speed")} value={`${item.windAverageSpeed ?? 'b.d.'} m/s`} date={item.windAverageSpeedDate} stamp={stamp} />
            <MeteoRow label={t("map-marker-wind-max-speed")} value={`${item.windMaximumSpeed ?? 'b.d.'} m/s`} date={item.windMaximumSpeedDate} stamp={stamp} />
            <MeteoRow label={t("map-marker-wind-direction")} value={item.windDirection != null ? `${item.windDirection}°` : 'b.d.'} date={item.windDirectionDate} stamp={stamp} />
            <MeteoRow label={t("map-marker-wind-gusts")} value={`${item.windGust10min ?? 'b.d.'} m/s`} date={item.windGust10minDate} stamp={stamp} />
            <MeteoRow label={t("map-marker-precipitation")} value={`${item.precipitation10min ?? 'b.d.'} mm`} date={item.precipitation10minDate} stamp={stamp} />
            <MeteoRow label={t("map-marker-humidity")} value={`${item.relativeHumidity ?? 'b.d.'} %`} date={item.relativeHumidityDate} stamp={stamp} />
        </View>
    );

    return (
        <Animated.View
            pointerEvents="box-none"
            style={[
                styles.anchor,
                { left: pct(position[1] / 10), top: pct((1000 - position[0]) / 10), transform: [{ scale: invScale ?? 1 }] },
            ]}
        >
            <Pressable style={styles.hit} hitSlop={8} onPress={() => setPopupOpen(true)}>
                {dotIcon}
            </Pressable>
            <Modal visible={popupOpen} transparent animationType="fade" onRequestClose={() => setPopupOpen(false)}>
                <Pressable style={styles.backdrop} onPress={() => setPopupOpen(false)}>
                    <Pressable style={styles.card} onPress={() => {}}>
                        <ScrollView showsVerticalScrollIndicator={false}>{popupContent}</ScrollView>
                    </Pressable>
                </Pressable>
            </Modal>
        </Animated.View>
    );
}

interface MeteoPresentationProps {
    stations: MeteoStation[];
    getPosition: (lat: number, lon: number) => [number, number];
    translateKey: Map<string, string>;
    invScale?: InvScale;
}

export const MeteoPresentation: React.FC<MeteoPresentationProps> = ({ stations, getPosition, translateKey, invScale }) => {
    return (
        <>
            {stations.map((item, index) => {
                if (item.latitudeGeo == null || item.longitudeGeo == null) return null;
                const mapPosition = getPosition(item.latitudeGeo, item.longitudeGeo);
                return <MeteoMarker key={`meteo-${item.stationCode || index}`} item={item} position={mapPosition} translateKey={translateKey} invScale={invScale} />;
            })}
        </>
    );
};

const CAPITAL_ALIASES: Array<string> = [
    'BIAŁYSTOK',
    'KATOWICE',
    'GDAŃSK',
    'GORZÓW WIELKOPOLSKI',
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

export function filterCapitalMeteo(stations: MeteoStation[]): MeteoStation[] {
    const matchedCapitals: MeteoStation[] = [];

    CAPITAL_ALIASES.forEach((capitalName) => {
        const found = stations.find(s => {
            const name = s.stationName.toUpperCase();
            if (name === capitalName) return true;
            const boundary = name.slice(capitalName.length, capitalName.length + 1);
            if (name.startsWith(capitalName) && (boundary === '' || /[\s\-]/.test(boundary))) {
                return true;
            }
            const words = name.split(/[\s\-]+/);
            return words.includes(capitalName);
        });

        if (found) {
            matchedCapitals.push(found);
        }
    });

    return matchedCapitals;
}

const styles = StyleSheet.create({
    anchor: {
        position: 'absolute',
        width: 28,
        height: 28,
        marginLeft: -14,
        marginTop: -14,
    },
    hit: {
        width: 28,
        height: 28,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dot: {
        width: 11,
        height: 11,
        borderRadius: 6,
        backgroundColor: '#2e7d32',
        borderWidth: 1.5,
        borderColor: '#ffffff',
        elevation: 3,
        shadowColor: '#000',
        shadowOpacity: 0.5,
        shadowRadius: 2,
        shadowOffset: { width: 0, height: 0 },
    },
    labelBox: {
        position: 'absolute',
        top: 23,
        left: -66,
        width: 160,
        alignItems: 'center',
    },
    labelName: {
        fontSize: 9,
        fontWeight: '600',
        color: '#1b5e20',
        textShadowColor: '#ffffff',
        textShadowRadius: 3,
        textShadowOffset: { width: 0, height: 0 },
    },
    labelValue: {
        fontSize: 11,
        fontWeight: '700',
        color: '#2e7d32',
        textShadowColor: '#ffffff',
        textShadowRadius: 3,
        textShadowOffset: { width: 0, height: 0 },
    },
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    card: {
        width: '88%',
        maxWidth: 380,
        maxHeight: '80%',
        backgroundColor: '#ffffff',
        borderRadius: 14,
        padding: 16,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    title: {
        flex: 1,
        color: '#2e7d32',
        fontSize: 16,
        fontWeight: '700',
    },
    badge: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#2e7d32',
        backgroundColor: '#e8f5e9',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        overflow: 'hidden',
        marginLeft: 8,
    },
    meta: {
        fontSize: 12,
        color: '#666666',
        marginVertical: 2,
    },
    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: '#cfcfcf',
        marginVertical: 8,
    },
    value: {
        fontSize: 14,
        color: '#222222',
        marginTop: 4,
    },
    bold: {
        fontWeight: '700',
    },
    stamp: {
        fontSize: 11,
        color: '#888888',
        marginBottom: 2,
    },
});
