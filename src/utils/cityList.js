/**
 * List of available cities with their display names and file names
 */
export const CITIES = [
  { name: 'Adelaide', file: 'adelaide.parquet' },
  { name: 'Amman', file: 'amman.parquet' },
  { name: 'Amsterdam', file: 'amsterdam.parquet' },
  { name: 'Baku', file: 'baku.parquet' },
  { name: 'Bangkok', file: 'bangkok.parquet' },
  { name: 'Beijing', file: 'beijing.parquet' },
  { name: 'Berlin', file: 'berlin.parquet' },
  { name: 'Bogotá', file: 'bogota.parquet' },
  { name: 'Bouaké', file: 'bouake.parquet' },
  { name: 'Brisbane', file: 'brisbane.parquet' },
  { name: 'Budapest', file: 'budapest.parquet' },
  { name: 'Buenos Aires', file: 'buenos_aires.parquet' },
  { name: 'Bulawayo', file: 'bulawayo.parquet' },
  { name: 'Calgary', file: 'calgary.parquet' },
  { name: 'Canberra', file: 'canberra.parquet' },
  { name: 'Colombo', file: 'colombo.parquet' },
  { name: 'Delhi', file: 'delhi.parquet' },
  { name: 'Dhaka', file: 'dhaka.parquet' },
  { name: 'Guatemala City', file: 'guatemala.parquet' },
  { name: 'Jakarta', file: 'jakarta.parquet' },
  { name: 'Johannesburg', file: 'johannesburg.parquet' },
  { name: 'Kahramanmaraş', file: 'kahramanmaras.parquet' },
  { name: 'Karachi', file: 'karachi.parquet' },
  { name: 'Kyiv', file: 'kyiv.parquet' },
  { name: 'Lasi', file: 'lasi.parquet' },
  { name: 'Lima', file: 'lima.parquet' },
  { name: 'London', file: 'london.parquet' },
  { name: 'Los Angeles', file: 'los_angeles.parquet' },
  { name: 'Madrid', file: 'madrid.parquet' },
  { name: 'Mexico City', file: 'mexico.parquet' },
  { name: 'Minsk', file: 'minsk.parquet' },
  { name: 'Moscow', file: 'moscow.parquet' },
  { name: 'Nairobi', file: 'nairobi.parquet' },
  { name: 'New York', file: 'new_york.parquet' },
  { name: 'Oran', file: 'oran.parquet' },
  { name: 'Ottawa', file: 'ottawa.parquet' },
  { name: 'Panama City', file: 'panama.parquet' },
  { name: 'Paris', file: 'paris.parquet' },
  { name: 'Portland', file: 'portland.parquet' },
  { name: 'Rome', file: 'rome.parquet' },
  { name: 'Seoul', file: 'seoul.parquet' },
  { name: 'Singapore', file: 'singapore.parquet' },
  { name: 'Sulaymaniyah', file: 'sulaymaniyah.parquet' },
  { name: 'Taipei', file: 'taipei.parquet' },
  { name: 'Tehran', file: 'tehran.parquet' },
  { name: 'Tokyo', file: 'tokyo.parquet' },
  { name: 'Washington DC', file: 'washington.parquet' },
  { name: 'Wellington', file: 'wellington.parquet' },
  { name: 'Windhoek', file: 'windhoek.parquet' },
  { name: 'Yaoundé', file: 'yaounde.parquet' },
];

/**
 * Get city file path for loading
 * @param {string} cityName - Display name of the city
 * @returns {string} File path to the parquet file
 */
export const getCityFilePath = (cityName) => {
  const city = CITIES.find((c) => c.name === cityName);
  return city ? `/Cities/${city.file}` : null;
};

