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
export default function App() {
    const [view, setView] = useState<ViewType>('none');
    const [isLogin, setIsLogin] = useState<boolean>(false);
    const [translateKey,setTranslateKey]=useState<Map<string,string>>(new Map());
    const [languageCode, setLanguageCode] = useState<LanguageCode>("en");
    const [meteoAlertsForMap, setMeteoAlertsForMap] = useState<MeteoAllertDataProps[]>([]);
    useEffect(() => {
        let canceled = false;
        LanguageController({ languageCode })
            .then(map => { if (!canceled) setTranslateKey(map); })
            .catch(err => console.error("BŁĄD TŁUMACZEŃ", err));
        return () => { canceled = true; };
}, [languageCode]);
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
            {!isLogin && <LoginView isLoginProps={isLogin} onLoginChange={setIsLogin} translateKey={translateKey}/>}
            {isLogin && (
            <>      
            <TopMenu
                onViewChanged={setView}
                onLogout={() => setIsLogin(false)}
                translateKey={translateKey}
                onLanguageChange={setLanguageCode}
                activeView={view}
                />
            
                {view === 'conditions' && <MapView translateKey={translateKey} meteoCollector={meteoAlertsForMap}/>}
                {view === 'forecast' && <WeatherForecastView translateKey={translateKey}/>}
                {view === 'allerts' && <WeatherAllertView translateKey={translateKey}/>}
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