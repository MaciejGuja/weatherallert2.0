import { useState,useEffect } from 'react';
import MapView from './map/MapView';
import { TopMenu } from './Views/TopMenu';
import { LoginView } from './Views/LoginView';
import {LanguageController} from './Language/LanguageController'
import {ThemeController} from './assets/Themes/ThemeController'
import {WeatherForecastView} from './Views/WeatherForecast';
import { WeatherAllertView } from './Views/WeatherAllertView';
import {MeteoAllertDataCollector, type MeteoAllertDataProps} from './WeatherAPI/AllertDataCollector'
export type ViewType = 'none' | 'conditions' | 'forecast' | 'allerts';
export type LanguageCode = "pl" | "en" | "de";
export type ThemeCode = "wh" | "bl" | "ol";
export default function App() {
    const [loginInUse,setLoginInUse]=useState('');
    const [view, setView] = useState<ViewType>('conditions');
    const [isLogin, setIsLogin] = useState<boolean>(false);
    const [translateKey,setTranslateKey]=useState<Map<string,string>>(new Map());
    const [languageCode, setLanguageCode] = useState<LanguageCode>("pl");
    const [themeCode, setThemeCode] = useState<ThemeCode>("ol");
    const [themeManager,setThemeManager]=useState<Map<string,string>>(new Map());
    const [meteoAlertsForMap, setMeteoAlertsForMap] = useState<MeteoAllertDataProps[]>([]);
    useEffect(() => {
        let canceled = false;
        ThemeController({ themeCode })
            .then(map => { if (!canceled) setThemeManager(map); })
            .catch(err => console.error("BŁĄD MOTYWU", err));
        return () => { canceled = true; };
}, [themeCode]);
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
        <div style={{ position: 'relative', width: '100vw', height: '100vh' }}>
            {!isLogin && <LoginView isLoginProps={isLogin} onLoginChange={setIsLogin} translateKey={translateKey} onLoginSet={setLoginInUse}/>}
            {isLogin && (
            <>      
            <TopMenu loginInUse={loginInUse} onViewChanged={setView} onLogout={()=>setIsLogin(false)} translateKey={translateKey} onLanguageChange={setLanguageCode} themeManager={themeManager} onThemeChange={setThemeCode}/>
            <div style={{
                position: 'absolute',
                top: 56,
                left: 0,
                right: 0,
                bottom: 0,
            }}>
                {view === 'conditions' && <MapView translateKey={translateKey} meteoCollector={meteoAlertsForMap} themeManager={themeManager}/>}
                {view === 'forecast' && <WeatherForecastView translateKey={translateKey} themeManager={themeManager}/>}
                {view === 'allerts' && <WeatherAllertView translateKey={translateKey} themeManager={themeManager}/>}
            </div>
            </>
            )}
        </div>
    );
}
