import React, { useMemo, useState } from 'react';
import { Animated, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export interface HydroStation {
    stationCode: string | null;
    stationName: string;
    river: string | null;
    province: string | null;
    longitudeGeo: number | null;
    latitudeGeo: number | null;
    stationEstablishmentYear: string | null;
    zeroGaugeElevation: string | null;
    riverKilometer: string | null;
    alarmLevel: string | null;
    warningLevel: string | null;
    waterLevel: string | null;
    waterLevelMeasurementDate: string | null;
    waterTemperature: string | null;
    waterTemperatureMeasurementDate: string | null;
    flow: string | null;
    flowDate: string | null;
    icePhenomenon: string | null;
    icePhenomenonMeasurementDate: string | null;
    overgrowthPhenomenon: string | null;
    overgrowthPhenomenonMeasurementDate: string | null;
}

type InvScale = Animated.AnimatedInterpolation<number>;

const pct = (v: number) => `${v}%` as `${number}%`;

export function normalizeHydroData(item: any): HydroStation {
    return {
        stationCode: item.stationCode ?? null,
        stationName: item.stationName ?? 'Nieznana stacja',
        river: item.river ?? null,
        province: item.province ?? null,
        longitudeGeo: item.longitude ?? null,
        latitudeGeo: item.latitude ?? null,
        stationEstablishmentYear: item.stationEstablishmentYear ?? null,
        zeroGaugeElevation: item.zeroGaugeElevation ?? null,
        riverKilometer: item.riverKilometer ?? null,
        alarmLevel: item.alarmLevel ?? null,
        warningLevel: item.warningLevel ?? null,
        waterLevel: item.waterLevel ?? null,
        waterLevelMeasurementDate: item.waterLevelMeasurementDate ?? null,
        waterTemperature: item.waterTemperature ?? null,
        waterTemperatureMeasurementDate: item.waterTemperatureMeasurementDate ?? null,
        flow: item.flow ?? null,
        flowDate: item.flowDate ?? null,
        icePhenomenon: item.icePhenomenon ?? null,
        icePhenomenonMeasurementDate: item.icePhenomenonMeasurementDate ?? null,
        overgrowthPhenomenon: item.overgrowthPhenomenon ?? null,
        overgrowthPhenomenonMeasurementDate: item.overgrowthPhenomenonMeasurementDate ?? null,
    };
}

function toNumber(value: string | null): number | null {
    if (value == null || value.trim() === '') return null;
    const parsed = Number(value.replace(',', '.'));
    return Number.isNaN(parsed) ? null : parsed;
}

function getHydroColor(item: HydroStation): string {
    const level = toNumber(item.waterLevel);
    const alarm = toNumber(item.alarmLevel);
    const warning = toNumber(item.warningLevel);

    if (level !== null && alarm !== null && level >= alarm) return '#c62828';
    if (level !== null && warning !== null && level >= warning) return '#ef6c00';
    return '#1565c0';
}

function makeHydroDotIcon(label: string, waterLevel: string | null | undefined, color: string): React.ReactElement {
    const levelText = waterLevel !== undefined && waterLevel !== null && waterLevel !== '' ? `${waterLevel} cm` : '';

    return (
        <>
            <View style={[styles.dot, { backgroundColor: color }]} />
            <View style={styles.labelBox} pointerEvents="none">
                <Text style={styles.labelName} numberOfLines={1}>{label}</Text>
                {levelText !== '' && <Text style={[styles.labelValue, { color }]}>{levelText}</Text>}
            </View>
        </>
    );
}

function HydroMeta({ text }: { text: string }) {
    return <Text style={styles.meta}>{text}</Text>;
}

function HydroRow({ label, value, date, stamp }: { label: string; value: string; date?: string | null; stamp: string }) {
    return (
        <View>
            <Text style={styles.value}>
                <Text style={styles.bold}>{label}</Text> {value}
            </Text>
            {!!date && <Text style={styles.stamp}>{stamp} {date}</Text>}
        </View>
    );
}

type HydroMarkerProps = {
    item: HydroStation;
    position: [number, number];
    translateKey: Map<string, string>;
    invScale?: InvScale;
}

export function HydroMarker({ item, position, translateKey, invScale }: HydroMarkerProps) {
    const [popupOpen, setPopupOpen] = useState(false);

    const name = item.stationName;
    const level = item.waterLevel;
    const color = getHydroColor(item);
    const t = (key: string) => translateKey.get(key) ?? '';
    const stamp = t("map-marker-hydro-measurement-date");

    const dotIcon = useMemo(() => makeHydroDotIcon(name, level, color), [name, level, color, translateKey]);

    const popupContent = (
        <View>
            <View style={styles.header}>
                <Text style={styles.title}>{name}</Text>
                <Text style={styles.badge}>HYDRO</Text>
            </View>
            {!!item.stationCode && <HydroMeta text={`${t("map-marker-hydro-station-code")} ${item.stationCode}`} />}
            {!!item.river && <HydroMeta text={`${t("map-marker-hydro-river")} ${item.river}`} />}
            {!!item.riverKilometer && <HydroMeta text={`${t("map-marker-hydro-river-kilometer")} ${item.riverKilometer} km`} />}
            {!!item.province && <HydroMeta text={`${t("map-marker-hydro-province")} ${item.province}`} />}
            {!!item.stationEstablishmentYear && <HydroMeta text={`${t("map-marker-hydro-established-year")} ${item.stationEstablishmentYear}`} />}
            {!!item.zeroGaugeElevation && <HydroMeta text={`${t("map-marker-hydro-zero-gauge-elevation")} ${item.zeroGaugeElevation} m n.p.m.`} />}
            <View style={styles.divider} />

            <HydroRow label={t("map-marker-hydro-water-level")} value={`${item.waterLevel ?? 'b.d.'} cm`} date={item.waterLevelMeasurementDate} stamp={stamp} />
            <HydroRow label={t("map-marker-hydro-warning-level")} value={`${item.warningLevel ?? 'b.d.'} cm`} stamp={stamp} />
            <HydroRow label={t("map-marker-hydro-alarm-level")} value={`${item.alarmLevel ?? 'b.d.'} cm`} stamp={stamp} />
            <HydroRow label={t("map-marker-hydro-water-temperature")} value={`${item.waterTemperature ?? 'b.d.'} °C`} date={item.waterTemperatureMeasurementDate} stamp={stamp} />
            <HydroRow label={t("map-marker-hydro-flow")} value={`${item.flow ?? 'b.d.'} m³/s`} date={item.flowDate} stamp={stamp} />
            <HydroRow label={t("map-marker-hydro-ice-phenomenon")} value={`${item.icePhenomenon ?? 'b.d.'}`} date={item.icePhenomenonMeasurementDate} stamp={stamp} />
            <HydroRow label={t("map-marker-hydro-overgrowth-phenomenon")} value={`${item.overgrowthPhenomenon ?? 'b.d.'}`} date={item.overgrowthPhenomenonMeasurementDate} stamp={stamp} />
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

interface HydroPresentationProps {
    stations: HydroStation[];
    getPosition: (lat: number, lon: number) => [number, number];
    translateKey: Map<string, string>;
    invScale?: InvScale;
}

export const HydroPresentation: React.FC<HydroPresentationProps> = ({ stations, getPosition, translateKey, invScale }) => {
    return (
        <>
            {stations.map((item, index) => {
                if (item.latitudeGeo == null || item.longitudeGeo == null) return null;
                const mapPosition = getPosition(item.latitudeGeo, item.longitudeGeo);
                return <HydroMarker key={`hydro-${item.stationCode || index}`} item={item} position={mapPosition} translateKey={translateKey} invScale={invScale} />;
            })}
        </>
    );
};

const CAPITAL_ALIASES: Array<string> = [
    'Głogów',
    'Toruń',
    'Dęblin',
    'Kostrzyn n. Odrą',
    'Sieradz',
    'Kraków – Bielany',
    'Warszawa-Bulwary',
    'Koźle',
    'Rzeszów',
    'Piątnica-Łomża',
    'Tczew',
    'Krzyżanowice',
    'Sandomierz',
    'Samborowo',
    'Poznań Most Rocha',
    'Bielinek',
];

function normalizeStationName(name: string): string {
    return name.toUpperCase().replace(/[^\p{L}\p{N}]+/gu, '');
}

export function filterCapitalHydro(stations: HydroStation[]): HydroStation[] {
    const matchedCapitals: HydroStation[] = [];

    CAPITAL_ALIASES.forEach((capitalName) => {
        const alias = normalizeStationName(capitalName);

        const found =
            stations.find(s => normalizeStationName(s.stationName) === alias) ??
            stations.find(s => {
                const name = normalizeStationName(s.stationName);
                return name.startsWith(alias) || alias.startsWith(name);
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
        color: '#0d47a1',
        textShadowColor: '#ffffff',
        textShadowRadius: 3,
        textShadowOffset: { width: 0, height: 0 },
    },
    labelValue: {
        fontSize: 11,
        fontWeight: '700',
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
        color: '#1565c0',
        fontSize: 16,
        fontWeight: '700',
    },
    badge: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#1565c0',
        backgroundColor: '#e3f2fd',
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