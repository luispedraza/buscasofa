import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import FuelFilters from './FuelFilters';
import './FuelTable.css';
import { getDistanceKm } from '../apis/utils';

const PAGE_SIZE = 20;

type DistanceOrigin = 'location' | 'city';

function parseCoordinate(value: unknown) {
  const coordinate = Number.parseFloat(String(value ?? '').replace(',', '.'));
  return Number.isFinite(coordinate) ? coordinate : null;
}

const FuelTable = ({ stations }) => {

  // Filtros
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedFuel, setSelectedFuel] = useState('');
  const [selectedRadius, setSelectedRadius] = useState<number | ''>('');
  const [distanceOrigin, setDistanceOrigin] = useState<DistanceOrigin>('location');
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [locationError, setLocationError] = useState('');

  // Orden
  const [sortField, setSortField] = useState<string>('Precio Gasoleo A');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);


  // Provincias y ciudades únicas
  const provinces = useMemo(
    () => Array.from(new Set(stations.map(s => s.Provincia))).sort(),
    [stations]
  );
  const cities = useMemo(
    () =>
      Array.from(
        new Set(
          stations
            .filter(s => !selectedProvince || s.Provincia === selectedProvince)
            .map(s => s.Municipio)
        )
      ).sort(),
    [stations, selectedProvince]
  );

  const cityCenter = useMemo<[number, number] | null>(() => {
    if (!selectedCity) return null;
    const cityStations = stations.filter(station =>
      station.Municipio === selectedCity
      && (!selectedProvince || station.Provincia === selectedProvince)
    );
    let latitudeSum = 0;
    let longitudeSum = 0;
    let coordinateCount = 0;

    cityStations.forEach(station => {
      const latitude = parseCoordinate(station['Latitud']);
      const longitude = parseCoordinate(station['Longitud (WGS84)']);
      if (latitude !== null && longitude !== null) {
        latitudeSum += latitude;
        longitudeSum += longitude;
        coordinateCount += 1;
      }
    });

    return coordinateCount
      ? [latitudeSum / coordinateCount, longitudeSum / coordinateCount]
      : null;
  }, [stations, selectedCity, selectedProvince]);

  const requestUserLocation = (radius: number) => {
    if (!navigator.geolocation) {
      setSelectedRadius('');
      setLocationError('Tu navegador no permite obtener la ubicación.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      position => {
        setUserLocation([position.coords.latitude, position.coords.longitude]);
        setSelectedRadius(radius);
        setLocationError('');
      },
      () => {
        setSelectedRadius('');
        setLocationError('No se pudo obtener tu ubicación. Comprueba los permisos e inténtalo de nuevo.');
      }
    );
  };

  const handleRadiusChange = (value: string) => {
    if (!value) {
      setSelectedRadius('');
      setLocationError('');
      return;
    }

    const radius = Number(value);
    if (distanceOrigin === 'city') {
      if (!cityCenter) {
        setSelectedRadius('');
        setLocationError('No hay coordenadas disponibles para la ciudad seleccionada.');
        return;
      }
      setSelectedRadius(radius);
      setLocationError('');
      return;
    }

    if (userLocation) {
      setSelectedRadius(radius);
      setLocationError('');
      return;
    }
    requestUserLocation(radius);
  };

  const handleDistanceOriginChange = (origin: DistanceOrigin) => {
    setDistanceOrigin(origin);
    if (selectedRadius === '') {
      setLocationError('');
      return;
    }

    if (origin === 'city') {
      if (!cityCenter) {
        setSelectedRadius('');
        setLocationError('Selecciona una ciudad con coordenadas para medir la distancia desde ella.');
        return;
      }
      setLocationError('');
      return;
    }

    if (userLocation) {
      setLocationError('');
      return;
    }
    requestUserLocation(selectedRadius);
  };

  const handleProvinceChange = (province: string) => {
    setSelectedProvince(province);
    setSelectedCity('');
    setDistanceOrigin('location');
    if (distanceOrigin === 'city') {
      setSelectedRadius('');
      setLocationError('');
    }
  };

  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    setDistanceOrigin(city ? 'city' : 'location');
    if (!city && distanceOrigin === 'city') {
      setSelectedRadius('');
      setLocationError('');
    }
  };

  // Filtrado
  const filteredStations = useMemo(() => {
    return stations.filter(station => {
      const matchProvince = !selectedProvince || station.Provincia === selectedProvince;
      const matchCity = distanceOrigin === 'city' && selectedRadius !== ''
        ? true
        : !selectedCity || station.Municipio === selectedCity;
      const matchFuel =
        !selectedFuel ||
        (station[selectedFuel] && station[selectedFuel].replace(',', '.') !== '' && station[selectedFuel] !== '-');
      let matchRadius = true;
      if (selectedRadius !== '') {
        const latitude = parseCoordinate(station['Latitud']);
        const longitude = parseCoordinate(station['Longitud (WGS84)']);
        const center = distanceOrigin === 'city' ? cityCenter : userLocation;
        matchRadius = center !== null
          && latitude !== null
          && longitude !== null
          && getDistanceKm(center[0], center[1], latitude, longitude) <= selectedRadius;
      }
      return matchProvince && matchCity && matchFuel && matchRadius;
    });
  }, [stations, selectedProvince, selectedCity, selectedFuel, selectedRadius, distanceOrigin, cityCenter, userLocation]);

  // Ordenación (siempre se ordena por sortField, haya o no combustible seleccionado).
  // Las gasolineras sin precio en ese combustible van al final.
  const sortedStations = useMemo(() => {
    const toNum = (v?: string) => {
      const n = parseFloat((v || '').replace(',', '.'));
      return isNaN(n) ? null : n;
    };
    return [...filteredStations].sort((a, b) => {
      const aVal = toNum(a[sortField]);
      const bVal = toNum(b[sortField]);
      if (aVal === null && bVal === null) return 0;
      if (aVal === null) return 1;
      if (bVal === null) return -1;
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    });
  }, [filteredStations, sortField, sortOrder]);

  // Paginación
  const totalPages = Math.ceil(sortedStations.length / PAGE_SIZE);
  const paginatedStations = sortedStations.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  // Cambiar orden
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Reset página al cambiar filtros
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedProvince, selectedCity, selectedFuel, selectedRadius]);


  return (
    <div>
      <h2>Precios de combustibles en gasolineras españolas</h2>
      <FuelFilters
        provinces={provinces}
        cities={cities}
        selectedProvince={selectedProvince}
        selectedCity={selectedCity}
        selectedFuel={selectedFuel}
        selectedRadius={selectedRadius}
        distanceOrigin={distanceOrigin}
        onProvinceChange={handleProvinceChange}
        onCityChange={handleCityChange}
        onFuelChange={setSelectedFuel}
        onRadiusChange={handleRadiusChange}
        onDistanceOriginChange={handleDistanceOriginChange}
      />
      {locationError && <p role="alert">{locationError}</p>}
      <table className="fuel-table">
        <thead>
          <tr>
            <th>Gasolinera</th>
            <th>Dirección</th>
            <th>Municipio</th>
            <th>
              <button
                className="sortable"
                onClick={() => handleSort('Precio Gasoleo A')}
              >
                Gasóleo A {sortField === 'Precio Gasoleo A' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </button>
            </th>
            <th>
              <button
                className="sortable"
                onClick={() => handleSort('Precio Gasolina 95 E5')}
              >
                Gasolina 95 E5 {sortField === 'Precio Gasolina 95 E5' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </button>
            </th>
            <th>Detalle</th>
          </tr>
        </thead>
        <tbody>
          {paginatedStations.map((station, idx) => (
            <tr key={station.IDEESS || idx}>
              <td>{station['Rótulo']}</td>
              <td>{station['Dirección']}</td>
              <td>{station['Municipio']}</td>
              <td>{station['Precio Gasoleo A']}</td>
              <td>{station['Precio Gasolina 95 E5']}</td>
              <td>
                <Link
                  to={`/station/${station.IDEESS}`}
                  state={{
                    gobackLink: "/lista"
                  }}
                >
                  Ver detalle
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* Paginación */}
      <div className="pagination">
        <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>
          {'<<'}
        </button>
        <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
          {'<'}
        </button>
        <span>
          Página {currentPage} de {totalPages}
        </span>
        <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
          {'>'}
        </button>
        <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}>
          {'>>'}
        </button>
      </div>
    </div>
  );
};

export default FuelTable;