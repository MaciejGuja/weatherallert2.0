import React, { useEffect, useState } from 'react';
import {
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
    type ImageSourcePropType,
} from 'react-native';
import { ForecastDataCollector } from '../WeatherAPI/ForecastDataCollector';
import {
    APP_HEADER_HEIGHT,
    APP_NAV_HEIGHT,
} from '../map/Synop';

const TOTAL_DAYS = 14;

const WEATHER_ICONS: Record<string, ImageSourcePropType> = {
    'blizzard.png': require('../assets/weather_icons/blizzard.png'),
    'blowingsnow.png': require('../assets/weather_icons/blowingsnow.png'),
    'clear.png': require('../assets/weather_icons/clear.png'),
    'cloudy.png': require('../assets/weather_icons/cloudy.png'),
    'cloudyw.png': require('../assets/weather_icons/cloudyw.png'),
    'cold.png': require('../assets/weather_icons/cold.png'),
    'drizzle.png': require('../assets/weather_icons/drizzle.png'),
    'drizzlef.png': require('../assets/weather_icons/drizzlef.png'),
    'dust.png': require('../assets/weather_icons/dust.png'),
    'fair.png': require('../assets/weather_icons/fair.png'),
    'flurries.png': require('../assets/weather_icons/flurries.png'),
    'flurriesw.png': require('../assets/weather_icons/flurriesw.png'),
    'fog.png': require('../assets/weather_icons/fog.png'),
    'freezingrain.png': require('../assets/weather_icons/freezingrain.png'),
    'hazy.png': require('../assets/weather_icons/hazy.png'),
    'hot.png': require('../assets/weather_icons/hot.png'),
    'mcloudy.png': require('../assets/weather_icons/mcloudy.png'),
    'mcloudyr.png': require('../assets/weather_icons/mcloudyr.png'),
    'mcloudyrw.png': require('../assets/weather_icons/mcloudyrw.png'),
    'mcloudys.png': require('../assets/weather_icons/mcloudys.png'),
    'mcloudysf.png': require('../assets/weather_icons/mcloudysf.png'),
    'mcloudysfw.png': require('../assets/weather_icons/mcloudysfw.png'),
    'mcloudysw.png': require('../assets/weather_icons/mcloudysw.png'),
    'mcloudyt.png': require('../assets/weather_icons/mcloudyt.png'),
    'mcloudytw.png': require('../assets/weather_icons/mcloudytw.png'),
    'mcloudyw.png': require('../assets/weather_icons/mcloudyw.png'),
    'na.png': require('../assets/weather_icons/na.png'),
    'pcloudy.png': require('../assets/weather_icons/pcloudy.png'),
    'pcloudyr.png': require('../assets/weather_icons/pcloudyr.png'),
    'pcloudyrw.png': require('../assets/weather_icons/pcloudyrw.png'),
    'pcloudys.png': require('../assets/weather_icons/pcloudys.png'),
    'pcloudysf.png': require('../assets/weather_icons/pcloudysf.png'),
    'pcloudysfw.png': require('../assets/weather_icons/pcloudysfw.png'),
    'pcloudysw.png': require('../assets/weather_icons/pcloudysw.png'),
    'pcloudyt.png': require('../assets/weather_icons/pcloudyt.png'),
    'pcloudytw.png': require('../assets/weather_icons/pcloudytw.png'),
    'pcloudyw.png': require('../assets/weather_icons/pcloudyw.png'),
    'rain.png': require('../assets/weather_icons/rain.png'),
    'rainandsnow.png': require('../assets/weather_icons/rainandsnow.png'),
    'raintosnow.png': require('../assets/weather_icons/raintosnow.png'),
    'rainw.png': require('../assets/weather_icons/rainw.png'),
    'showers.png': require('../assets/weather_icons/showers.png'),
    'showersw.png': require('../assets/weather_icons/showersw.png'),
    'sleet.png': require('../assets/weather_icons/sleet.png'),
    'sleetsnow.png': require('../assets/weather_icons/sleetsnow.png'),
    'smoke.png': require('../assets/weather_icons/smoke.png'),
    'snow.png': require('../assets/weather_icons/snow.png'),
    'snowshowers.png': require('../assets/weather_icons/snowshowers.png'),
    'snowshowersw.png': require('../assets/weather_icons/snowshowersw.png'),
    'snowtorain.png': require('../assets/weather_icons/snowtorain.png'),
    'snoww.png': require('../assets/weather_icons/snoww.png'),
    'sunny.png': require('../assets/weather_icons/sunny.png'),
    'sunnyw.png': require('../assets/weather_icons/sunnyw.png'),
    'tstorm.png': require('../assets/weather_icons/tstorm.png'),
    'tstorms.png': require('../assets/weather_icons/tstorms.png'),
    'tstormsw.png': require('../assets/weather_icons/tstormsw.png'),
    'wind.png': require('../assets/weather_icons/wind.png'),
    'wintrymix.png': require('../assets/weather_icons/wintrymix.png'),
};

function resolveWeatherIcon(icon: string | null | undefined): ImageSourcePropType | null {
    if (!icon) return null;
    const key = icon.endsWith('.png') ? icon : `${icon}.png`;
    return WEATHER_ICONS[key] ?? WEATHER_ICONS['na.png'];
}

type WeatherForecastViewProps = {
    translateKey: Map<string, string>;
    themeManager: Map<string, string>;
};

type ForecastDay = {
    date?: string | null;
    tempMaxC?: number | string | null;
    tempMinC?: number | string | null;
    windSpeedKph?: number | null;
    windGustKph?: number | null;
    windDir?: string | null;
    windDirDeg?: number | null;
    icon?: string | null;
    rainMm?: number | null;
};

const forecastCache = new Map<string, ForecastDay[]>();
const forecastInFlight = new Map<string, Promise<ForecastDay[]>>();

function loadForecast(city: string): Promise<ForecastDay[]> {
    const cached = forecastCache.get(city);
    if (cached) return Promise.resolve(cached);

    const inflight = forecastInFlight.get(city);
    if (inflight) return inflight;

    const promise = ForecastDataCollector(city)
        .then((data) => {
            const list = Array.isArray(data) ? data : [];
            forecastCache.set(city, list);
            forecastInFlight.delete(city);
            return list;
        })
        .catch(() => {
            forecastInFlight.delete(city);
            return [];
        });

    forecastInFlight.set(city, promise);
    return promise;
}

function getDayLabel(index: number): string {
    const d = new Date();
    d.setDate(d.getDate() + index);
    return new Intl.DateTimeFormat('pl-PL', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(d);
}

export function WeatherForecastView({ translateKey, themeManager }: WeatherForecastViewProps) {
    const [query, setQuery] = useState('');
    const [inputValue, setInputValue] = useState('');

    const bgPrimary = themeManager?.get('theme-bg-primary') ?? '#ffffff';
    const bgSecondary = themeManager?.get('theme-bg-secondary') ?? '#f8f9fa';
    const borderPrimary = themeManager?.get('theme-border-primary') ?? '#e0e0e0';
    const borderStrong = themeManager?.get('theme-border-strong') ?? '#c0c0c0';
    const textPrimary = themeManager?.get('theme-text-primary') ?? '#222222';
    const textSecondary = themeManager?.get('theme-text-secondary') ?? '#888888';

    const [error, setError] = useState(false);

    const handleSearch = () => {
    const city = inputValue.trim();
    if (!city) {
        setQuery('');
        setError(false);
        return;
    }
    setError(false);
    loadForecast(city).then((data) => {
        if (data.length === 0) {
            setQuery('');
            setError(true);
        } else {
            setError(false);
            setQuery(city);
        }
    });
};

    return (
        <View style={[styles.root, { backgroundColor: bgPrimary }]}>
            <View style={styles.topArea}>
                <View style={[styles.searchBox, { backgroundColor: bgSecondary, borderColor: borderPrimary }]}>
                    <TextInput
                        style={[styles.searchInput, { backgroundColor: bgPrimary, borderColor: borderStrong, color: textPrimary }]}
                        value={inputValue}
                        onChangeText={setInputValue}
                        onSubmitEditing={handleSearch}
                        placeholder={translateKey.get('forecast-input-text') || 'Wpisz nazwę miasta...'}
                        placeholderTextColor={textSecondary}
                        accessibilityLabel="Szukaj Miasta"
                        returnKeyType="search"
                        autoCorrect={false}
                    />
                    <Pressable style={styles.searchButton} onPress={handleSearch}>
                        <Text style={styles.searchButtonText}>
                            {translateKey.get('forecast-input-search')}
                        </Text>
                    </Pressable>
                </View>
            </View>

            {!!query && !error && (
                <ScrollView
                    style={styles.cardsScroll}
                    contentContainerStyle={styles.cardsContent}
                >
                    {Array.from({ length: TOTAL_DAYS }, (_, index) => (
                        <View key={index} style={styles.page}>
                            <ForecastMarkerInput
                                city={query}
                                index={index}
                                translateKey={translateKey}
                                themeManager={themeManager}
                            />
                        </View>
                    ))}
                </ScrollView>
            )}
            {error && (
                <View style={styles.errorWrap}>
                    <Text style={[styles.inputValue, { color: textPrimary }]}>
                        {translateKey.get('forecast-error')}
                    </Text>
                </View>
)}
        </View>
    );
}

export function ForecastMarkerInput({
    city,
    index,
    translateKey,
    themeManager,
}: {
    city: string;
    index: number;
    query?: string;
    translateKey: Map<string, string>;
    themeManager: Map<string, string>;
}) {
    const [forecast, setForecast] = useState<ForecastDay[]>([]);

    const bgSecondary = themeManager?.get('theme-bg-secondary') ?? '#f8f9fa';
    const borderPrimary = themeManager?.get('theme-border-primary') ?? '#e0e0e0';
    const textPrimary = themeManager?.get('theme-text-primary') ?? '#333333';
    const forecastBadgeBg = themeManager?.get('theme-forecast-day-badge-bg') ?? '#e3f2fd';
    const forecastBadgeText = themeManager?.get('theme-forecast-day-badge-text') ?? '#0077b6';

    useEffect(() => {
        let canceled = false;
        loadForecast(city).then((data) => {
            if (!canceled) setForecast(data);
        });
        return () => {
            canceled = true;
        };
    }, [city]);

    const day = forecast[index];
    const iconSource = resolveWeatherIcon(day?.icon);
    const dayLabel = day?.date ? day.date : getDayLabel(index);

    return (
        <View style={[styles.inputCard, { backgroundColor: bgSecondary, borderColor: borderPrimary }]}>
            <View style={styles.inputCardHeader}>
                <Text style={[styles.inputCity, { color: textPrimary }]} numberOfLines={1}>
                    {city}
                </Text>
                <Text style={[styles.inputBadge, { backgroundColor: forecastBadgeBg, color: forecastBadgeText }]}>
                    {dayLabel}
                </Text>
            </View>

            <View style={[styles.inputDivider, { backgroundColor: borderPrimary }]} />

            <View style={styles.inputCardBody}>
                {iconSource ? (
                    <Image
                        source={iconSource}
                        style={styles.weatherIcon}
                        resizeMode="contain"
                    />
                ) : (
                    <View style={styles.weatherIconPlaceholder} />
                )}

                <Text style={[styles.inputValue, { color: textPrimary }]}>
                    <Text style={styles.inputBold}>
                        {translateKey.get('forecast-input-temperature')}{' '}
                    </Text>
                    {day?.tempMaxC ?? '-'} °C
                </Text>

                <Text style={[styles.inputValue, { color: textPrimary }]}>
                    <Text style={styles.inputBold}>
                        {translateKey.get('forecast-input-wind')}{' '}
                    </Text>
                    {day?.windSpeedKph ?? '-'} km/h
                </Text>

                <Text style={[styles.inputValue, { color: textPrimary }]}>
                    <Text style={styles.inputBold}>
                        {translateKey.get('forecast-input-wind-2')}
                    </Text>{' '}
                    {day?.windGustKph ?? '-'} km/h
                </Text>

                <Text style={[styles.inputValue, { color: textPrimary }]}>
                    <Text style={styles.inputBold}>
                        {translateKey.get('forecast-input-rain')}{' '}
                    </Text>
                    {day?.rainMm ?? '-'} mm
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        paddingTop: APP_HEADER_HEIGHT,
        paddingBottom: APP_NAV_HEIGHT,
    },
    topArea: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 8,
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        borderWidth: 1,
        borderRadius: 10,
        padding: 8,
    },
    searchInput: {
        flex: 1,
        paddingVertical: 14,
        paddingHorizontal: 14,
        borderRadius: 8,
        borderWidth: 1,
        fontSize: 17,
    },
    searchButton: {
        paddingVertical: 14,
        paddingHorizontal: 16,
        backgroundColor: '#0077b6',
        borderRadius: 8,
    },
    searchButtonText: {
        color: '#ffffff',
        fontWeight: '700',
        fontSize: 16,
    },
    cardsScroll: {
        flex: 1,
    },
    cardsContent: {
        paddingHorizontal: 16,
        paddingBottom: 16,
        gap: 12,
    },
    page: {
        width: '100%',
    },
    inputCard: {
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 16,
        paddingVertical: 14,
        overflow: 'hidden',
    },
    errorWrap: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 24,
        },
            inputCardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    inputCity: {
        flex: 1,
        fontSize: 20,
        fontWeight: '700',
    },
    inputBadge: {
        fontSize: 13,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 4,
        fontWeight: '700',
        overflow: 'hidden',
        marginLeft: 8,
    },
    inputDivider: {
        height: 1,
        marginBottom: 14,
    },
    inputCardBody: {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    weatherIcon: {
        width: 110,
        height: 110,
    },
    weatherIconPlaceholder: {
        width: 110,
        height: 110,
    },
    inputValue: {
        fontSize: 17,
        textAlign: 'center',
    },
    inputBold: {
        fontWeight: '700',
    },
});