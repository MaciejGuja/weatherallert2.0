import { useState,useEffect } from 'react';
import { View,Text, StyleSheet } from 'react-native';
import MapView from './map/Synop';
import { TopMenu } from './Views/TopMenu';
import { LoginView } from './Views/LoginView';
import {LanguageController} from './Language/LanguageController'
import {WeatherForecastView} from './Views/WeatherForecast';
import { WeatherAllertView } from './Views/WeatherAllertView';
import {MeteoAllertDataCollector, type MeteoAllertDataProps} from './WeatherAPI/AllertDataCollector'
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
export type ViewType = 'none' | 'conditions' | 'forecast' | 'allerts';
export type LanguageCode = "pl" | "en" | "de";
import {ThemeController} from './Themes/ThemeController'
export type ThemeCode = "wh" | "bl" | "ol";
export default function App() {
    const [view, setView] = useState<ViewType>('conditions');
    const [isLogin, setIsLogin] = useState<boolean>(false);
    const [translateKey,setTranslateKey]=useState<Map<string,string>>(new Map());
    const [languageCode, setLanguageCode] = useState<LanguageCode>("en");
    const [meteoAlertsForMap, setMeteoAlertsForMap] = useState<MeteoAllertDataProps[]>([]);
    const [themeCode, setThemeCode] = useState<ThemeCode>("ol");
    const [themeManager,setThemeManager]=useState<Map<string,string>>(new Map());
    useEffect(() => {
        let canceled = false;
        LanguageController({ languageCode })
            .then(map => { if (!canceled) setTranslateKey(map); })
            .catch(err => console.error("BŁĄD TŁUMACZEŃ", err));
        return () => { canceled = true; };
}, [languageCode]);
useEffect(() => {
        let canceled = false;
        ThemeController({ themeCode })
            .then(map => { if (!canceled) setThemeManager(map); })
            .catch(err => console.error("BŁĄD MOTYWU", err));
        return () => { canceled = true; };
}, [themeCode]);
    useEffect(() => {
        let canceled = false;
        const load = () => {
            MeteoAllertDataCollector()
                .then(data => { if (!canceled) setMeteoAlertsForMap([...data]); })
                .catch(err => console.error("Błąd alertów dla mapy:", err));
        };
        load();
        const timer = setInterval(load, 5 * 60 * 1000);
        return () => { canceled = true; clearInterval(timer); };
    }, []);
    return (
        <SafeAreaProvider>
        <View style={styles.container}>
            {!isLogin && <LoginView isLoginProps={isLogin} onLoginChange={setIsLogin} translateKey={translateKey} />}
            {isLogin && (
            <>      
            <TopMenu
                onViewChanged={setView}
                onLogout={() => setIsLogin(false)}
                translateKey={translateKey}
                onLanguageChange={setLanguageCode}
                activeView={view}
                themeManager={themeManager} onThemeChange={setThemeCode}
                />
            
                {view === 'conditions' && <MapView translateKey={translateKey} meteoCollector={meteoAlertsForMap} themeManager={themeManager}/>}
                {view === 'forecast' && <WeatherForecastView translateKey={translateKey} themeManager={themeManager}/>}
                {view === 'allerts' && <WeatherAllertView translateKey={translateKey} themeManager={themeManager}/>}
            </>
            )}
        </View>
        </SafeAreaProvider>
    );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
    },
});