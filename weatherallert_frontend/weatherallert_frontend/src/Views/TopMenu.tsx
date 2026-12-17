import { useRef, useState } from 'react';
import { SideSettingsMenu } from './SideSettingsMenu';
import { TranslateSettingsMenu } from './TranslateSettingsMenu';
import {ThemeSettingsMenu} from './ThemeSettingsMenu';
import type { LanguageCode } from '../App';
import type { ThemeCode } from '../App';

type ViewType = 'none' | 'conditions' | 'forecast' | 'allerts';

type TopMenuProps = {
    onViewChanged: (view: ViewType) => void;
    onLogout: () => void;
    translateKey: Map<string, string>;
    themeManager: Map<string, string>;
    onThemeChange: (code: ThemeCode) => void;
    onLanguageChange: (code: LanguageCode) => void;
    loginInUse: string;
};

export function TopMenu({
    onViewChanged,
    onLogout,
    translateKey,
    themeManager,
    onThemeChange,
    onLanguageChange,
    loginInUse,
}: TopMenuProps) {
    const [isSideSettingsOpen, setSettingsOpen] = useState(false);
    const [isTranslateSettingsOpen, setIsTranslateSettingsOpen] = useState(false);
    const [isThemeSettingsOpen, setIsThemeSettingsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement | null>(null);
    const settingsBtnRef = useRef<HTMLButtonElement | null>(null);
    const translateBtnRef = useRef<HTMLButtonElement | null>(null);
    const themeBtnRef = useRef<HTMLButtonElement | null>(null);

    const bg = themeManager.get('theme-topbar-bg') ?? '#f8f9fa';
    const border = themeManager.get('theme-topbar-border') ?? '#e0e0e0';
    const textColor = themeManager.get('theme-text-primary') ?? '#373e46';
    const menuPressed = themeManager.get('theme-menu-pressed') ?? '#cccfd6';
    const btnBg = themeManager.get('theme-topbar-button') ?? '#f8f9fa';
    const btnPressed = themeManager.get('theme-topbar-button-pressed') ?? '#cccfd6';
    const logo = themeManager.get('theme-logo') ?? '/weather_allert_logo_transparent.png';

    const menuButtonStyle: React.CSSProperties = {
        border: 'none',
        borderRadius: 9999,
        outline: 'none',
        minWidth: 150,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        background: 'transparent',
        color: textColor,
        padding: '10px 20px',
        fontSize: 12,
        fontFamily: "'Optimistic', sans-serif",
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        whiteSpace: 'nowrap',
    };

    const iconButtonStyle: React.CSSProperties = {
        width: 54,
        height: 54,
        padding: 0,
        border: 'none',
        outline: 'none',
        borderRadius: '50%',
        backgroundColor: btnBg,
        backgroundSize: '24px 24px',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        cursor: 'pointer',
        transition: 'background-color 0.3s ease',
        appearance: 'none',
    };

    return (
        <div
            ref={menuRef}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                height: 56,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: bg,
                borderBottom: `1px solid ${border}`,
                zIndex: 1000,
                boxSizing: 'border-box',
            }}
        >
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'space-evenly', flex: 1 }}>
                <img
                    src={"/weather_allert_logo_transparent.png"}
                    alt="Logo"
                    style={{
                        height: '56px',
                        width: '99px',
                        filter: themeManager.get('theme-logo') ?? 'none',}
}
                />
                <button
                    style={menuButtonStyle}
                    onClick={() => onViewChanged('conditions')}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = menuPressed;
                        e.currentTarget.style.color = textColor;
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = textColor;
                    }}
                >
                    {translateKey.get('tob-bar-current-conditions')}
                </button>
                <button
                    style={menuButtonStyle}
                    onClick={() => onViewChanged('forecast')}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = menuPressed;
                        e.currentTarget.style.color = textColor;
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = textColor;
                    }}
                >
                    {translateKey.get('tob-bar-weather-conditions')}
                </button>
                <button
                    style={menuButtonStyle}
                    onClick={() => onViewChanged('allerts')}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = menuPressed;
                        e.currentTarget.style.color = textColor;
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = textColor;
                    }}
                >
                    {translateKey.get('tob-bar-weather-dangers')}
                </button>
                <button
                    ref={themeBtnRef}
                    style={{
                        ...iconButtonStyle,
                        backgroundImage: `url(${themeManager.get('theme-theme-icon') ?? '/theme_changer_transparent.png'})`,
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = btnPressed)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = btnBg)}
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsThemeSettingsOpen(!isThemeSettingsOpen);
                    }}
                />
                <button
                    ref={translateBtnRef}
                    style={{
                        ...iconButtonStyle,
                         backgroundImage: `url(${themeManager.get('theme-translate-icon') ?? '/translate_transparent.png'})`,
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = btnPressed)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = btnBg)}
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsTranslateSettingsOpen(!isTranslateSettingsOpen);
                    }}
                />
                <button
                    ref={settingsBtnRef}
                    style={{
                        ...iconButtonStyle,
                        backgroundImage: `url(${themeManager.get('theme-settings-icon') ?? '/settings_transparent.png'})`,
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = btnPressed)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = btnBg)}
                    onClick={(e) => {
                        e.stopPropagation();
                        setSettingsOpen(!isSideSettingsOpen);
                    }}
                />
            </div>
            <SideSettingsMenu
                loginInUse={loginInUse}
                isOpen={isSideSettingsOpen}
                onClose={() => setSettingsOpen(false)}
                toggleButtonRef={settingsBtnRef}
                onLogout={() => onLogout()}
                themeManager={themeManager}
                translateKey={translateKey}
            />
            <TranslateSettingsMenu
                isOpen={isTranslateSettingsOpen}
                onClose={() => setIsTranslateSettingsOpen(false)}
                toggleButtonRef={translateBtnRef}
                onLogout={() => onLogout()}
                themeManager={themeManager}
                translateKey={translateKey}
                onLanguageChange={onLanguageChange}
            />
            <ThemeSettingsMenu
                isOpen={isThemeSettingsOpen}
                onLogout={()=>onLogout()}
                onClose={() => setIsThemeSettingsOpen(false)}
                toggleButtonRef={themeBtnRef}
                onThemeChange={onThemeChange}
                themeManager={themeManager}
                translateKey={translateKey}
            />
        </div>
    );
}