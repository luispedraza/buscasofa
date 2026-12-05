import React from 'react';

interface FuelFiltersProps {
    provinces: string[];
    cities: string[];
    selectedProvince: string;
    selectedCity: string;
    selectedFuel: string;
    selectedRadius: number | '';
    distanceOrigin: 'location' | 'city';
    onProvinceChange: (value: string) => void;
    onCityChange: (value: string) => void;
    onFuelChange: (value: string) => void;
    onRadiusChange: (value: string) => void;
    onDistanceOriginChange: (value: 'location' | 'city') => void;
}

const FuelFilters: React.FC<FuelFiltersProps> = ({
    provinces,
    cities,
    selectedProvince,
    selectedCity,
    selectedFuel,
    selectedRadius,
    distanceOrigin,
    onProvinceChange,
    onCityChange,
    onFuelChange,
    onRadiusChange,
    onDistanceOriginChange,
}) => (
    <div className="fuel-filters">
        <select value={selectedProvince} onChange={e => onProvinceChange(e.target.value)}>
            <option value="">Provincia</option>
            {provinces.map(prov => (
                <option key={prov} value={prov}>{prov}</option>
            ))}
        </select>
        <select value={selectedCity} onChange={e => onCityChange(e.target.value)}>
            <option value="">Ciudad</option>
            {cities.map(city => (
                <option key={city} value={city}>{city}</option>
            ))}
        </select>
        <select value={selectedFuel} onChange={e => onFuelChange(e.target.value)}>
            <option value="">Tipo de combustible</option>
            <option value="Precio Gasoleo A">Gasóleo A</option>
            <option value="Precio Gasolina 95 E5">Gasolina 95 E5</option>
            {/* Agrega más tipos si lo deseas */}
        </select>
        <select
            aria-label="Centro de la distancia"
            value={distanceOrigin}
            onChange={e => onDistanceOriginChange(e.target.value as 'location' | 'city')}
        >
            <option value="location">Desde mi ubicación</option>
            <option value="city" disabled={!selectedCity}>Desde la ciudad seleccionada</option>
        </select>
        <select
            aria-label="Distancia en kilómetros"
            value={selectedRadius}
            onChange={e => onRadiusChange(e.target.value)}
        >
            <option value="">Distancia</option>
            <option value="5">5 km</option>
            <option value="10">10 km</option>
            <option value="20">20 km</option>
            <option value="50">50 km</option>
        </select>
    </div>
);

export default FuelFilters;