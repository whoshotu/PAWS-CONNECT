import { useState, useEffect } from 'react';
import { MapPin, Search, Filter, Phone, Globe, Loader2, Navigation } from 'lucide-react';

interface Service {
  id: string;
  name: string;
  service_type: string;
  description: string;
  address: string;
  phone: string;
  website: string;
  distance?: number;
}

export function ServiceFinder() {
  const [services, setServices] = useState<Service[]>([]);
  const [filteredServices, setFilteredServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(false);
  const [locationStatus, setLocationStatus] = useState<'idle' | 'locating' | 'success' | 'error'>('idle');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');

  const serviceTypes = [
    { value: 'all', label: 'All Services' },
    { value: 'veterinary', label: 'Veterinary' },
    { value: 'pet_store', label: 'Pet Store' },
    { value: 'shelter', label: 'Animal Shelter' },
    { value: 'boarding', label: 'Boarding / Grooming' },
  ];

  useEffect(() => {
    filterServices();
  }, [searchTerm, selectedType, services]);

  const requestLocationAndFetch = () => {
    setLocationStatus('locating');
    setLoading(true);

    if (!navigator.geolocation) {
      setLocationStatus('error');
      setLoading(false);
      alert("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationStatus('success');
        fetchServicesFromOpenStreetMap(position.coords.latitude, position.coords.longitude);
      },
      (error) => {
        console.error("Error getting location:", error);
        setLocationStatus('error');
        setLoading(false);
        alert("Could not get your location. Please allow location access in your browser to find nearby services.");
      }
    );
  };

  const fetchServicesFromOpenStreetMap = async (lat: number, lon: number) => {
    try {
      // 15km radius (15000 meters)
      const radius = 15000; 
      
      const query = `
        [out:json][timeout:25];
        (
          node["amenity"="veterinary"](around:${radius},${lat},${lon});
          node["shop"="pet"](around:${radius},${lat},${lon});
          node["amenity"="animal_boarding"](around:${radius},${lat},${lon});
          node["amenity"="animal_shelter"](around:${radius},${lat},${lon});
        );
        out body;
      `;

      const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: query
      });

      if (!response.ok) throw new Error('Failed to fetch from OpenStreetMap');
      
      const data = await response.json();
      
      const mappedServices: Service[] = data.elements
        .filter((el: any) => el.tags && el.tags.name)
        .map((el: any) => {
          
          let type = 'veterinary';
          if (el.tags.shop === 'pet') type = 'pet_store';
          if (el.tags.amenity === 'animal_shelter') type = 'shelter';
          if (el.tags.amenity === 'animal_boarding') type = 'boarding';

          // Calculate rough distance in km
          const R = 6371; // Earth's radius in km
          const dLat = (el.lat - lat) * Math.PI / 180;
          const dLon = (el.lon - lon) * Math.PI / 180;
          const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat * Math.PI / 180) * Math.cos(el.lat * Math.PI / 180) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
          const distance = R * c;

          const address = [
            el.tags['addr:housenumber'],
            el.tags['addr:street'],
            el.tags['addr:city']
          ].filter(Boolean).join(' ') || 'Address not listed';

          return {
            id: el.id.toString(),
            name: el.tags.name,
            service_type: type,
            description: el.tags.description || `Local ${type.replace('_', ' ')}`,
            address: address,
            phone: el.tags.phone || el.tags['contact:phone'] || '',
            website: el.tags.website || el.tags['contact:website'] || '',
            distance: distance
          };
        });

      // Sort by nearest first
      mappedServices.sort((a, b) => (a.distance || 0) - (b.distance || 0));
      
      setServices(mappedServices);
    } catch (error) {
      console.error('Error fetching OSM data:', error);
      alert("Failed to load live data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const filterServices = () => {
    let filtered = services;

    if (selectedType !== 'all') {
      filtered = filtered.filter(s => s.service_type === selectedType);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(term) ||
        s.address.toLowerCase().includes(term)
      );
    }

    setFilteredServices(filtered);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Live Services Near You</h2>
          <p className="text-gray-600">Find real grooming, veterinary, and pet care services in your exact area</p>
        </div>
        
        <button 
          onClick={requestLocationAndFetch}
          disabled={loading || locationStatus === 'locating'}
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-blue-400"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Navigation className="w-5 h-5" />}
          {locationStatus === 'success' ? 'Update My Location' : 'Find Near Me'}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search services..."
              className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
            >
              {serviceTypes.map(type => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {locationStatus === 'idle' && services.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border-2 border-dashed border-gray-300">
          <Navigation className="w-16 h-16 text-blue-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Share your location</h3>
          <p className="text-gray-600 mb-6">We need your location to find real pet services near you</p>
          <button 
            onClick={requestLocationAndFetch}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Find Services Near Me
          </button>
        </div>
      ) : loading ? (
        <div className="flex flex-col items-center justify-center h-64 bg-white rounded-xl border border-gray-200 shadow-sm">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
          <p className="text-gray-600 font-medium">Scanning your local area for pet services...</p>
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border-2 border-dashed border-gray-300">
          <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No services found in a 15km radius</h3>
          <p className="text-gray-600">Try adjusting your filters or searching from a different location</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <div key={service.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-1 leading-tight">{service.name}</h3>
                  <span className="inline-block px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full mt-1">
                    {service.service_type.replace('_', ' ').charAt(0).toUpperCase() + service.service_type.replace('_', ' ').slice(1)}
                  </span>
                </div>
                {service.distance !== undefined && (
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-sm font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">
                      {service.distance.toFixed(1)} km
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-3 mt-auto pt-4 border-t border-gray-100">
                <div className="flex items-start gap-3 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5 text-gray-400" />
                  <span className="leading-snug">{service.address}</span>
                </div>

                {service.phone && (
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <a href={`tel:${service.phone}`} className="hover:text-blue-600 font-medium transition-colors">
                      {service.phone}
                    </a>
                  </div>
                )}

                {service.website && (
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Globe className="w-4 h-4 text-gray-400" />
                    <a href={service.website} target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 font-medium transition-colors truncate">
                      Website
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
