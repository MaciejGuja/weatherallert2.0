import { useMemo, useState } from 'react';
import type { DataType } from './types';
import { buildAlertLevelMap, type AlertLevelMap } from './utils';
import { useStations, useGeoData, useDisplayedStations, useProvinceModal } from './hooks';
import { DataTypeMenu, MainMap, ProvinceModal, CityScan } from './components';
import type { MeteoAllertDataProps } from '../WeatherAPI/AllertDataCollector'

/**
 * @brief Inicjalizacja mapy.
 * @return Widok mapy wraz z całą obsługą stanu.
 */
type MapProps={
    translateKey: Map<string, string>;
    meteoCollector: MeteoAllertDataProps[];
    themeManager: Map<string, string>;
}
export default function MapView({translateKey,meteoCollector,themeManager}: MapProps) {
    const [dataType, setDataType] = useState<DataType>('synop');

    const bgPrimary = themeManager?.get('theme-bg-primary') ?? '#ffffff';

    const { synopStations, meteoStations, hydroStations, loading } = useStations(dataType);
    const { geoData, powiatGeoData, gminaGeoData } = useGeoData();
    const alertLevels = useMemo<AlertLevelMap>(
    () => (dataType === 'hydro' ? new Map() : buildAlertLevelMap(meteoCollector)),
    [dataType, meteoCollector]
);
    const { displayedSynopStations, displayedMeteoStations,displayedHydroStations, activeStations, allStations, stationCount } = useDisplayedStations(
        dataType, synopStations, meteoStations, hydroStations
    );
    const modal = useProvinceModal({ dataType, geoData, powiatGeoData, gminaGeoData, allStations, activeStations });

    return (
        <div style={{ position: 'fixed', inset: 0, background: bgPrimary, overflow: 'hidden' }}>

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
                themeManager={themeManager}
                translateKey={translateKey}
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
            <DataTypeMenu
                themeManager={themeManager}
                dataType={dataType}
                synopCount={synopStations.length}
                meteoCount={meteoStations.length}
                hydroCount={hydroStations.length}
                onChange={setDataType}
                translateKey={translateKey}
            />
        </div>
    );
}