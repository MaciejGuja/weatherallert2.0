import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { TOP_MENU_HEIGHT, SIDE_MENU_WIDTH } from '../map/constans';
import { FlagPL, FlagGB, FlagDE } from '../assets/Flags';
import type { LanguageCode } from '../App';

type TranslateSettingsProps = {
    isOpen: boolean;
    onClose: () => void;
    toggleButtonRef: RefObject<HTMLButtonElement | null>;
    onLogout: () => void;
    translateKey: Map<string, string>;
    onLanguageChange: (code: LanguageCode) => void;
    themeManager: Map<string, string>;
};

export function TranslateSettingsMenu({
    isOpen,
    onClose,
    toggleButtonRef,
    onLogout,
    translateKey,
    onLanguageChange,
    themeManager,
}: TranslateSettingsProps) {
    const menuRef = useRef<HTMLDivElement>(null);

    const handleLanguage = (code: LanguageCode) => {
        onLanguageChange(code);
    };
    const menuBg = themeManager.get('theme-translate-menu-bg') ?? '#f8f9fa';
    const menuPressed = themeManager.get('theme-translate-menu-pressed') ?? '#646977';
    const menuShadow = themeManager.get('theme-translate-menu-shadow') ?? 'rgba(0,0,0,0.1)';
    const btnBg = themeManager.get('theme-translate-btn-primary') ?? '#a9b1c0';
    const btnText = themeManager.get('theme-translate-btn-primary-text') ?? '#f0f0f0';

    const btnPrimaryBase: React.CSSProperties = {
        height: 50,
        width: '100%',
        boxSizing: 'border-box',
        backgroundColor: btnBg,
        color: btnText,
        boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2), 0 2px 4px -1px rgba(37, 99, 235, 0.1)',
    };

    const btnLanguageBase: React.CSSProperties = {
        display: 'grid',
        gridTemplateColumns: '24px 90px',
        columnGap: 12,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 0,
    };

    const btnLanguageSpan: React.CSSProperties = {
        textAlign: 'left',
        color: btnText,
    };

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (!isOpen) {
                return;
            }
            if (toggleButtonRef.current && toggleButtonRef.current.contains(event.target as Node)) {
                return;
            }
            if (isOpen && menuRef.current && menuRef.current.contains(event.target as Node)) {
                return;
            }
            onClose();
        }
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, onClose, toggleButtonRef, onLogout, themeManager]);

    return (
        <aside
            ref={menuRef}
            style={{
                position: 'fixed',
                top: TOP_MENU_HEIGHT,
                right: 0,
                width: SIDE_MENU_WIDTH,
                height: `150px`,
                backgroundColor: menuBg,
                zIndex: 1501,
                boxSizing: 'border-box',
                transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
                transition: 'transform 0.3s ease-in-out',
                boxShadow: `-4px 0 15px ${menuShadow}`,
            }}
        >
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0px', marginTop: '1px' }}>
                <li>
                    <button
                        style={{ ...btnPrimaryBase, ...btnLanguageBase }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = menuPressed;
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(37, 99, 235, 0.3)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = btnBg;
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow =
                                '0 4px 6px -1px rgba(37, 99, 235, 0.2), 0 2px 4px -1px rgba(37, 99, 235, 0.1)';
                        }}
                        onClick={() => handleLanguage("pl")}
                    >
                        <FlagPL />
                        <span style={btnLanguageSpan}>{translateKey.get("translate-menu-polish")}</span>
                    </button>
                </li>
                <li>
                    <button
                        style={{ ...btnPrimaryBase, ...btnLanguageBase }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = menuPressed;
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(37, 99, 235, 0.3)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = btnBg;
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow =
                                '0 4px 6px -1px rgba(37, 99, 235, 0.2), 0 2px 4px -1px rgba(37, 99, 235, 0.1)';
                        }}
                        onClick={() => handleLanguage("en")}
                    >
                        <FlagGB />
                        <span style={btnLanguageSpan}>{translateKey.get("translate-menu-english")}</span>
                    </button>
                </li>
                <li>
                    <button
                        style={{ ...btnPrimaryBase, ...btnLanguageBase }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = menuPressed;
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(37, 99, 235, 0.3)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = btnBg;
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow =
                                '0 4px 6px -1px rgba(37, 99, 235, 0.2), 0 2px 4px -1px rgba(37, 99, 235, 0.1)';
                        }}
                        onClick={() => handleLanguage("de")}
                    >
                        <FlagDE />
                        <span style={btnLanguageSpan}>{translateKey.get("translate-menu-german")}</span>
                    </button>
                </li>
            </ul>
        </aside>
    );
}