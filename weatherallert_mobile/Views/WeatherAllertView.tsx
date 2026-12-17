import React, { useEffect, useMemo, useState } from 'react';
import {
    Image,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
    type ImageSourcePropType,
} from 'react-native';
import {
    MeteoAllertDataCollector,
    type MeteoAllertDataProps,
    HydroAllertDataCollector,
    type HydroAllertDataProps,
} from '../WeatherAPI/AllertDataCollector';
import { APP_HEADER_HEIGHT, APP_NAV_HEIGHT } from '../map/Synop';

type WeatherAllertViewProps = {
    translateKey: Map<string, string>;
    themeManager: Map<string, string>;
};

function backgroudLevel(x: string): string {
    switch (x) {
        case '1':
            return '#ffeb3b';
        case '2':
            return '#ff9800';
        case '3':
            return '#f44336';
        default:
            return '#f8f9fa';
    }
}

function setEventName(x: string, translateKey: Map<string, string>) {
    switch (x) {
        case 'Burze':
            return translateKey.get('warning-storms');
        case 'Gęsta mgła':
            return translateKey.get('warning-dense-fog');
        case 'Gwałtowne wzrosty stanów wody':
            return translateKey.get('warning-rapid-water-rises');
        case 'Intensywne opady deszczu':
            return translateKey.get('warning-heavy-rain');
        case 'Intensywne opady śniegu':
            return translateKey.get('warning-heavy-snow');
        case 'Mgła intensywnie osadzająca szadź':
            return translateKey.get('warning-freezing-fog');
        case 'Oblodzenie':
            return translateKey.get('warning-ice');
        case 'Opady marznące':
            return translateKey.get('warning-freezing-precipitation');
        case 'Opady śniegu':
            return translateKey.get('warning-snowfall');
        case 'Przymrozki':
            return translateKey.get('warning-frost');
        case 'Roztopy':
            return translateKey.get('warning-thaw');
        case 'Silny deszcz z burzami':
            return translateKey.get('warning-heavy-rain-thunderstorms');
        case 'Silny mróz':
            return translateKey.get('warning-severe-frost');
        case 'Silny wiatr':
            return translateKey.get('warning-strong-wind');
        case 'Upał':
            return translateKey.get('warning-heat');
        case 'Susza hydrologiczna':
            return translateKey.get('warning-hydrological-drought');
        case 'Wezbranie z przekroczeniem stanów alarmowych':
            return translateKey.get('warning-flood-alarm');
        case 'Wezbranie z przekroczeniem stanów ostrzegawczych':
            return translateKey.get('warning-flood-warning');
        case 'Zawieje zamiecie śnieżne':
            return translateKey.get('warning-snowstorms');
        default:
            return translateKey.get('warning-unknown');
    }
}

function isNotWorthy(alert: HydroAllertDataProps): boolean {
    return alert.level === '-1';
}

const ALERT_ICONS: Record<string, ImageSourcePropType> = {
    'Burze.png': require('../assets/weather_icons/allert_icons/Burze.png'),
    'Gęsta mgła.png': require('../assets/weather_icons/allert_icons/Gęsta mgła.png'),
    'Gwałtowne wzrosty stanów wody.png': require('../assets/weather_icons/allert_icons/Gwałtowne wzrosty stanów wody.png'),
    'Intensywne opady deszczu.png': require('../assets/weather_icons/allert_icons/Intensywne opady deszczu.png'),
    'Intensywne opady śniegu.png': require('../assets/weather_icons/allert_icons/Intensywne opady śniegu.png'),
    'Mgła intensywnie osadzająca szadź.png': require('../assets/weather_icons/allert_icons/Mgła intensywnie osadzająca szadź.png'),
    'Oblodzenie.png': require('../assets/weather_icons/allert_icons/Oblodzenie.png'),
    'Opady marznące.png': require('../assets/weather_icons/allert_icons/Opady marznące.png'),
    'Opady śniegu.png': require('../assets/weather_icons/allert_icons/Opady śniegu.png'),
    'Przymrozki.png': require('../assets/weather_icons/allert_icons/Przymrozki.png'),
    'Roztopy.png': require('../assets/weather_icons/allert_icons/Roztopy.png'),
    'Silny deszcz z burzami.png': require('../assets/weather_icons/allert_icons/Silny deszcz z burzami.png'),
    'Silny mróz.png': require('../assets/weather_icons/allert_icons/Silny mróz.png'),
    'Silny wiatr.png': require('../assets/weather_icons/allert_icons/Silny wiatr.png'),
    'Upał.png': require('../assets/weather_icons/allert_icons/Upał.png'),
    'Susza hydrologiczna.png': require('../assets/weather_icons/allert_icons/Susza hydrologiczna.png'),
    'Wezbranie z przekroczeniem stanów alarmowych.png': require('../assets/weather_icons/allert_icons/Wezbranie z przekroczeniem stanów alarmowych.png'),
    'Wezbranie z przekroczeniem stanów ostrzegawczych.png': require('../assets/weather_icons/allert_icons/Wezbranie z przekroczeniem stanów ostrzegawczych.png'),
    'Zawieje zamiecie śnieżne.png': require('../assets/weather_icons/allert_icons/Zawieje zamiecie śnieżne.png'),
};

function resolveAlertIcon(name: string | null | undefined): ImageSourcePropType | null {
    if (!name) return null;
    const key = name.endsWith('.png') ? name : `${name}.png`;
    return ALERT_ICONS[key] ?? null;
}

type CombinedAlert =
    | { type: 'meteo'; data: MeteoAllertDataProps }
    | { type: 'hydro'; data: HydroAllertDataProps };

export function WeatherAllertView({ translateKey, themeManager }: WeatherAllertViewProps) {
    const [meteoAlerts, setMeteoAlerts] = useState<MeteoAllertDataProps[]>([]);
    const [hydroAlerts, setHydroAlerts] = useState<HydroAllertDataProps[]>([]);
    const [selectedMeteoAlert, setSelectedMeteoAlert] = useState<MeteoAllertDataProps | null>(null);
    const [selectedHydroAlert, setSelectedHydroAlert] = useState<HydroAllertDataProps | null>(null);

    const bgPrimary = themeManager?.get('theme-bg-primary') ?? '#ffffff';
    const borderPrimary = themeManager?.get('theme-border-primary') ?? '#e0e0e0';
    const textPrimary = themeManager?.get('theme-text-primary') ?? '#373e46';
    const textMuted = themeManager?.get('theme-text-secondary') ?? '#666666';

    useEffect(() => {
        MeteoAllertDataCollector()
            .then((data) => setMeteoAlerts(data))
            .catch(() => {});
    }, []);

    useEffect(() => {
        HydroAllertDataCollector()
            .then((data) => setHydroAlerts(data))
            .catch(() => {});
    }, []);

    const combinedAlerts = useMemo<CombinedAlert[]>(() => {
        const hydro = hydroAlerts
            .filter((alert) => !isNotWorthy(alert))
            .map((data) => ({ type: 'hydro' as const, data }));
        const meteo = meteoAlerts.map((data) => ({ type: 'meteo' as const, data }));
        return [...hydro, ...meteo];
    }, [hydroAlerts, meteoAlerts]);

    return (
        <View style={[styles.root, { backgroundColor: bgPrimary }]}>
            {combinedAlerts.length === 0 ? (
                <View style={styles.emptyBox}>
                    <Text style={[styles.emptyText, { color: textMuted }]}>Brak ostrzeżeń</Text>
                </View>
            ) : (
                <ScrollView
                    style={styles.scroll}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {combinedAlerts.map((item, index) => {
                        if (item.type === 'hydro') {
                            const alert = item.data;
                            const iconSource = resolveAlertIcon(alert.eventName);
                            return (
                                <Pressable
                                    key={`hydro-${alert.eventId}-${index}`}
                                    style={({ pressed }) => [
                                        styles.alertCard,
                                        { backgroundColor: backgroudLevel(alert.level), borderColor: borderPrimary },
                                        pressed && styles.alertCardPressed,
                                    ]}
                                    onPress={() => setSelectedHydroAlert(alert)}
                                >
                                    <View style={styles.alertRow}>
                                        <View style={styles.alertIconBox}>
                                            {iconSource && (
                                                <Image
                                                    source={iconSource}
                                                    style={styles.alertIcon}
                                                    resizeMode="contain"
                                                />
                                            )}
                                        </View>
                                        <Text style={styles.alertTitle}>
                                            {setEventName(alert.eventName, translateKey)}
                                        </Text>
                                        <Text style={styles.alertProbability}>
                                            {alert.probability}%
                                        </Text>
                                    </View>
                                </Pressable>
                            );
                        }

                        const alert = item.data;
                        const iconSource = resolveAlertIcon(alert.eventName);
                        return (
                            <Pressable
                                key={`meteo-${alert.eventId}-${index}`}
                                style={({ pressed }) => [
                                    styles.alertCard,
                                    { backgroundColor: backgroudLevel(alert.level), borderColor: borderPrimary },
                                    pressed && styles.alertCardPressed,
                                ]}
                                onPress={() => setSelectedMeteoAlert(alert)}
                            >
                                <View style={styles.alertRow}>
                                    <View style={styles.alertIconBox}>
                                        {iconSource && (
                                            <Image
                                                source={iconSource}
                                                style={styles.alertIcon}
                                                resizeMode="contain"
                                            />
                                        )}
                                    </View>
                                    <Text style={styles.alertTitle}>
                                        {setEventName(alert.eventName, translateKey)}
                                    </Text>
                                    <Text style={styles.alertProbability}>
                                        {alert.probability}%
                                    </Text>
                                </View>
                            </Pressable>
                        );
                    })}
                </ScrollView>
            )}

            {selectedMeteoAlert && (
                <AllertMeteo
                    onClose={() => setSelectedMeteoAlert(null)}
                    meteo={selectedMeteoAlert}
                    translateKey={translateKey}
                    themeManager={themeManager}
                />
            )}

            {selectedHydroAlert && (
                <AllertHydro
                    onClose={() => setSelectedHydroAlert(null)}
                    hydro={selectedHydroAlert}
                    translateKey={translateKey}
                    themeManager={themeManager}
                />
            )}
        </View>
    );
}

export function AllertMeteo({
    onClose,
    meteo,
    translateKey,
    themeManager,
}: {
    onClose: () => void;
    meteo: MeteoAllertDataProps;
    translateKey: Map<string, string>;
    themeManager: Map<string, string>;
}) {
    const iconSource = resolveAlertIcon(meteo.eventName);
    const overlay = themeManager?.get('theme-bg-overlay') ?? 'rgba(0, 0, 0, 0.45)';
    const divider = themeManager?.get('theme-modal-divider') ?? '#e0e0e0';

    return (
        <Modal transparent visible animationType="fade" onRequestClose={onClose} statusBarTranslucent>
            <View style={[styles.modalBackdrop, { backgroundColor: overlay }]}>
                <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

                <View style={[styles.modalBox, { backgroundColor: backgroudLevel(meteo.level) }]}>
                    <View style={[styles.dragHandle, { borderBottomColor: divider }]} />

                    <Pressable style={styles.closeButton} onPress={onClose} accessibilityLabel="Zamknij">
                        <Text style={styles.closeButtonText}>✕</Text>
                    </Pressable>

                    <ScrollView
                        style={styles.modalScroll}
                        contentContainerStyle={styles.modalContent}
                        showsVerticalScrollIndicator={false}
                    >
                        <View style={styles.modalHeader}>
                            {iconSource && (
                                <Image source={iconSource} style={styles.modalIcon} resizeMode="contain" />
                            )}
                            <Text style={styles.modalTitle}>
                                {setEventName(meteo.eventName, translateKey)}
                            </Text>
                        </View>

                        <View style={styles.infoGrid}>
                            <Text style={styles.infoText}>
                                <Text style={styles.infoBold}>
                                    {translateKey.get('warning-info-level')}{' '}
                                </Text>
                                {meteo.level}
                            </Text>
                            <Text style={styles.infoText}>
                                <Text style={styles.infoBold}>
                                    {translateKey.get('warning-info-probability')}{' '}
                                </Text>
                                {meteo.probability}%
                            </Text>
                            <Text style={styles.infoText}>
                                <Text style={styles.infoBold}>
                                    {translateKey.get('warning-info-valid-from')}{' '}
                                </Text>
                                {meteo.validFrom}
                            </Text>
                            <Text style={styles.infoText}>
                                <Text style={styles.infoBold}>
                                    {translateKey.get('warning-info-valid-to')}{' '}
                                </Text>
                                {meteo.validTo}
                            </Text>
                            <Text style={styles.infoText}>
                                <Text style={styles.infoBold}>
                                    {translateKey.get('warning-info-published')}{' '}
                                </Text>
                                {meteo.publishedAt}
                            </Text>
                        </View>

                        <View style={styles.contentBox}>
                            <Text style={styles.infoBold}>
                                {translateKey.get('warning-info-content')}
                            </Text>
                            <Text style={styles.contentText}>{meteo.content}</Text>
                        </View>

                        {!!meteo.comment && meteo.comment !== 'Brak.' && (
                            <Text style={styles.commentText}>
                                <Text style={styles.infoBold}>
                                    {translateKey.get('warning-info-comment')}{' '}
                                </Text>
                                {meteo.comment}
                            </Text>
                        )}

                        <View style={styles.regionsBox}>
                            {!!meteo.province && meteo.province.length > 0 && (
                                <Text style={styles.regionText}>
                                    <Text style={styles.infoBold}>
                                        {translateKey.get('warning-info-provinces')}{' '}
                                    </Text>
                                    {meteo.province.join(', ')}
                                </Text>
                            )}
                            {!!meteo.country && meteo.country.length > 0 && (
                                <Text style={styles.regionText}>
                                    <Text style={styles.infoBold}>
                                        {translateKey.get('warning-info-counties')}{' '}
                                    </Text>
                                    {meteo.country.join(', ')}
                                </Text>
                            )}
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

export function AllertHydro({
    onClose,
    hydro,
    translateKey,
    themeManager,
}: {
    onClose: () => void;
    hydro: HydroAllertDataProps;
    translateKey: Map<string, string>;
    themeManager: Map<string, string>;
}) {
    const iconSource = resolveAlertIcon(hydro.eventName);
    const overlay = themeManager?.get('theme-bg-overlay') ?? 'rgba(0, 0, 0, 0.45)';
    const divider = themeManager?.get('theme-modal-divider') ?? '#e0e0e0';

    return (
        <Modal transparent visible animationType="fade" onRequestClose={onClose} statusBarTranslucent>
            <View style={[styles.modalBackdrop, { backgroundColor: overlay }]}>
                <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

                <View style={[styles.modalBox, { backgroundColor: backgroudLevel(hydro.level) }]}>
                    <View style={[styles.dragHandle, { borderBottomColor: divider }]} />

                    <Pressable style={styles.closeButton} onPress={onClose} accessibilityLabel="Zamknij">
                        <Text style={styles.closeButtonText}>✕</Text>
                    </Pressable>

                    <ScrollView
                        style={styles.modalScroll}
                        contentContainerStyle={styles.modalContent}
                        showsVerticalScrollIndicator={false}
                    >
                        <View style={styles.modalHeader}>
                            {iconSource && (
                                <Image source={iconSource} style={styles.modalIcon} resizeMode="contain" />
                            )}
                            <Text style={styles.modalTitle}>
                                {setEventName(hydro.eventName, translateKey)}
                            </Text>
                        </View>

                        <View style={styles.infoGrid}>
                            <Text style={styles.infoText}>
                                <Text style={styles.infoBold}>
                                    {translateKey.get('warning-info-level')}{' '}
                                </Text>
                                {hydro.level}
                            </Text>
                            <Text style={styles.infoText}>
                                <Text style={styles.infoBold}>
                                    {translateKey.get('warning-info-probability')}{' '}
                                </Text>
                                {hydro.probability}%
                            </Text>
                            <Text style={styles.infoText}>
                                <Text style={styles.infoBold}>
                                    {translateKey.get('warning-info-valid-from')}{' '}
                                </Text>
                                {hydro.validFrom}
                            </Text>
                            <Text style={styles.infoText}>
                                <Text style={styles.infoBold}>
                                    {translateKey.get('warning-info-valid-to')}{' '}
                                </Text>
                                {hydro.validTo}
                            </Text>
                            <Text style={styles.infoText}>
                                <Text style={styles.infoBold}>
                                    {translateKey.get('warning-info-published')}{' '}
                                </Text>
                                {hydro.publishedAt}
                            </Text>
                        </View>

                        <View style={styles.contentBox}>
                            <Text style={styles.infoBold}>
                                {translateKey.get('warning-info-content')}
                            </Text>
                            <Text style={styles.contentText}>{hydro.content}</Text>
                        </View>

                        {!!hydro.comment && hydro.comment !== 'Brak.' && (
                            <Text style={styles.commentText}>
                                <Text style={styles.infoBold}>
                                    {translateKey.get('warning-info-comment')}{' '}
                                </Text>
                                {hydro.comment}
                            </Text>
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        paddingTop: APP_HEADER_HEIGHT,
        paddingBottom: APP_NAV_HEIGHT,
    },
    emptyBox: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyText: {
        fontSize: 16,
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingVertical: 16,
        gap: 16,
    },
    alertCard: {
        width: '100%',
        borderWidth: 1,
        borderRadius: 10,
        padding: 12,
    },
    alertCardPressed: {
        opacity: 0.85,
    },
    alertRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    alertIconBox: {
        width: 70,
        alignItems: 'center',
        justifyContent: 'center',
    },
    alertIcon: {
        width: 64,
        height: 64,
    },
    alertTitle: {
        flex: 1,
        color: '#000000',
        fontSize: 15,
        fontWeight: '700',
        textAlign: 'center',
        paddingHorizontal: 8,
    },
    alertProbability: {
        width: 62,
        color: '#000000',
        fontSize: 22,
        fontWeight: '700',
        textAlign: 'center',
    },
    modalBackdrop: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalBox: {
        width: '90%',
        height: '75%',
        overflow: 'hidden',
        borderRadius: 16,
        elevation: 10,
    },
    dragHandle: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 40,
        zIndex: 10,
        backgroundColor: '#000000',
        borderBottomWidth: 1,
    },
    closeButton: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 28,
        height: 28,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.4)',
        borderRadius: 14,
        zIndex: 20,
    },
    closeButtonText: {
        color: '#ffffff',
        fontSize: 14,
        lineHeight: 14,
    },
    modalScroll: {
        flex: 1,
    },
    modalContent: {
        paddingTop: 54,
        paddingHorizontal: 18,
        paddingBottom: 24,
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        marginBottom: 16,
        paddingBottom: 16,
        borderBottomWidth: 2,
        borderBottomColor: 'rgba(0,0,0,0.1)',
    },
    modalIcon: {
        width: 72,
        height: 72,
    },
    modalTitle: {
        flex: 1,
        color: '#000000',
        fontSize: 22,
        fontWeight: '700',
    },
    infoGrid: {
        gap: 8,
        marginBottom: 16,
    },
    infoText: {
        color: '#000000',
        fontSize: 14,
    },
    infoBold: {
        fontWeight: '700',
        color: '#000000',
    },
    contentBox: {
        backgroundColor: 'rgba(255,255,255,0.4)',
        borderRadius: 10,
        padding: 14,
        marginBottom: 12,
    },
    contentText: {
        color: '#000000',
        fontSize: 14,
        lineHeight: 20,
        marginTop: 6,
    },
    commentText: {
        color: '#000000',
        fontSize: 13,
        fontStyle: 'italic',
        marginBottom: 12,
    },
    regionsBox: {
        gap: 8,
        marginTop: 8,
    },
    regionText: {
        color: '#000000',
        fontSize: 12,
        lineHeight: 18,
    },
});