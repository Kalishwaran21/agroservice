import React, { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Polygon, useMapEvents, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-geosearch/dist/geosearch.css';
import { GeoSearchControl, OpenStreetMapProvider } from 'leaflet-geosearch';
import L from 'leaflet';
import { FaLayerGroup, FaDrawPolygon, FaLeaf, FaTint, FaMapMarkerAlt, FaSearch, FaChartPie } from 'react-icons/fa';
import { saveField, fetchAllFields } from '../services/api';

// Fix Leaflet marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Comprehensive list of crops for forms and filters
export const PREDEFINED_CROPS = [
    "Apple", "Arecanut", "Banana", "Barley", "Bitter Gourd", "Black Gram (Urad)", "Bottle Gourd", 
    "Brinjal (Eggplant)", "Cabbage", "Cardamom", "Carrot", "Cashew", "Castor", "Cauliflower", 
    "Chilli", "Coconut", "Coffee", "Coriander", "Cotton", "Cucumber", "Cumin", "Finger Millet (Ragi)", 
    "Garlic", "Ginger", "Gram (Chana)", "Grapes", "Green Gram (Moong)", "Groundnut", "Guava", 
    "Jute", "Lentil (Masur)", "Linseed", "Maize", "Mango", "Millets", "Mustard", "Okra (Lady Finger)", 
    "Onion", "Orange", "Papaya", "Pearl Millet (Bajra)", "Pepper", "Pigeon Pea (Tur/Arhar)", 
    "Pineapple", "Pomegranate", "Potato", "Pumpkin", "Radish", "Rice", "Rubber", "Safflower", 
    "Sesame (Til)", "Sorghum (Jowar)", "Soybean", "Spinach", "Sugarcane", "Sunflower", "Sweet Potato", 
    "Tapioca (Cassava)", "Tea", "Tobacco", "Tomato", "Turmeric", "Wheat"
];

const SearchField = () => {
    const map = useMap();
    useEffect(() => {
        const provider = new OpenStreetMapProvider();
        const searchControl = new GeoSearchControl({
            provider,
            style: 'bar',
            showMarker: true,
            showPopup: false,
            autoClose: true,
            retainZoomLevel: false,
            animateZoom: true,
            keepResult: true,
            searchLabel: 'Search/Type location...',
        });
        map.addControl(searchControl);
        return () => map.removeControl(searchControl);
    }, [map]);
    return null;
};

const FieldFormModal = ({ isOpen, onClose, onSave, fieldArea }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        name: '',
        area: '',
        waterResource: 'Good',
        cropName: '',
        variety: '',
        season: 'Kharif (Monsoon)',
        plantingDate: '',
        stage: 'Sowing'
    });

    useEffect(() => {
        if (fieldArea) {
            setFormData(prev => ({ ...prev, area: fieldArea }));
        }
    }, [fieldArea]);

    if (!isOpen) return null;

    const handleNext = (e) => {
        e.preventDefault();
        if (formData.name) setStep(2);
    };

    const handleBack = () => {
        setStep(1);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
        setStep(1); // Reset step for next time
    };

    return (
        <div className="fixed inset-0 flex justify-center items-center z-[2000] backdrop-blur-sm">
            <div className="bg-white/90 backdrop-blur-md p-6 rounded-lg shadow-xl w-96 border border-white/20">
                <h2 className="text-xl font-bold mb-4">
                    {step === 1 ? 'Field Details' : 'Crop Details'}
                </h2>
                <form onSubmit={step === 1 ? handleNext : handleSubmit} className="space-y-4">
                    {step === 1 ? (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Field Name</label>
                                <input type="text" required className="mt-1 w-full border rounded p-2"
                                    value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. North Acre" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Area (in Acres)</label>
                                <input type="number" step="0.01" className="mt-1 w-full border rounded p-2"
                                    value={formData.area} onChange={e => setFormData({ ...formData, area: e.target.value })} placeholder="e.g. 1.25" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Water Resource</label>
                                <select className="mt-1 w-full border rounded p-2"
                                    value={formData.waterResource} onChange={e => setFormData({ ...formData, waterResource: e.target.value })}>
                                    <option>Good</option>
                                    <option>Medium</option>
                                    <option>Low</option>
                                </select>
                            </div>
                            <div className="flex justify-end space-x-2 pt-4">
                                <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700">Next</button>
                            </div>
                        </>
                    ) : (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Crop Name</label>
                                <select required className="mt-1 w-full border rounded p-2"
                                    value={formData.cropName} onChange={e => setFormData({ ...formData, cropName: e.target.value })}>
                                    <option value="" disabled>Select a Crop</option>
                                    {PREDEFINED_CROPS.map(c => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Variety</label>
                                <input type="text" className="mt-1 w-full border rounded p-2"
                                    value={formData.variety} onChange={e => setFormData({ ...formData, variety: e.target.value })} placeholder="e.g. Ponni" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Season</label>
                                <select className="mt-1 w-full border rounded p-2"
                                    value={formData.season} onChange={e => setFormData({ ...formData, season: e.target.value })}>
                                    <option>Kharif (Monsoon)</option>
                                    <option>Rabi (Winter)</option>
                                    <option>Zaid (Summer)</option>
                                    <option>All-Year</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Planting Date</label>
                                <input type="date" required className="mt-1 w-full border rounded p-2"
                                    value={formData.plantingDate} onChange={e => setFormData({ ...formData, plantingDate: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Current Stage</label>
                                <select className="mt-1 w-full border rounded p-2"
                                    value={formData.stage} onChange={e => setFormData({ ...formData, stage: e.target.value })}>
                                    <option>Sowing</option>
                                    <option>Vegetative</option>
                                    <option>Flowering</option>
                                    <option>Harvesting</option>
                                    <option>Post-Harvest</option>
                                </select>
                            </div>
                            <div className="flex justify-end space-x-2 pt-4">
                                <button type="button" onClick={handleBack} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Back</button>
                                <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">Save Field</button>
                            </div>
                        </>
                    )}
                </form>
            </div>
        </div>
    );
};

const LocateControl = () => {
    const [position, setPosition] = useState(null);
    const map = useMapEvents({
        locationfound(e) {
            setPosition(e.latlng);
            map.flyTo(e.latlng, 16);
        },
        locationerror(e) {
            alert("Location access denied or unavailable. Please enable Location services in your browser settings. Note: On some browsers, this requires HTTPS.");
            console.error(e);
        },
    });

    const handleLocate = () => {
        map.locate({ setView: true, maxZoom: 16, enableHighAccuracy: true });
    };

    return (
        <>
            <div className="leaflet-bottom leaflet-right" style={{ marginBottom: '30px' }}>
                <div className="leaflet-control leaflet-bar">
                    <button
                        onClick={handleLocate}
                        className="bg-white p-2 hover:bg-gray-100 text-gray-700 font-bold flex items-center justify-center w-10 h-10 shadow-md"
                        title="Locate Me"
                        style={{ cursor: 'pointer' }}
                    >
                        <FaMapMarkerAlt size={20} className="text-blue-600" />
                    </button>
                </div>
            </div>
            {position && (
                <Marker position={position}>
                    <Popup>You are here</Popup>
                </Marker>
            )}
        </>
    );
};

const MapBoundsFitter = ({ fields, filters }) => {
    const map = useMap();

    useEffect(() => {
        // First try to zoom to fields if they exist
        let successfullyZoomedToFields = false;
        
        if (fields && fields.length > 0 && (filters.district !== 'All' || filters.village !== 'All' || filters.crop !== 'All' || filters.size !== 'All' || filters.season !== 'All')) {
            const allPoints = [];
            
            fields.forEach(field => {
                if (field.boundary && field.boundary.length > 0) {
                    allPoints.push(...field.boundary);
                }
            });

            if (allPoints.length > 0) {
                try {
                    const bounds = L.latLngBounds(allPoints);
                    if (bounds.isValid()) {
                        // Increased maxZoom to 17 for much tighter zoom on small/individual fields
                        map.flyToBounds(bounds, { padding: [50, 50], maxZoom: 17, duration: 1.5 });
                        successfullyZoomedToFields = true;
                    }
                } catch (e) {
                    console.error("Map bounds error:", e);
                }
            }
        }
        
        // If no fields matched or no coordinates existed, but the user explicitly requested a location, geocode it!
        if (!successfullyZoomedToFields && (filters.district !== 'All' || filters.village !== 'All')) {
            const isVillageLevel = filters.village !== 'All';
            const queryLocation = isVillageLevel 
                ? `${filters.village}, ${filters.district !== 'All' ? filters.district : ""}, Tamil Nadu, India` 
                : `${filters.district}, Tamil Nadu, India`;
                
            // Use tighter zoom (16) if a specific village is searched, otherwise general district zoom (12)
            const fallbackZoom = isVillageLevel ? 16 : 12;

            const provider = new OpenStreetMapProvider();
            provider.search({ query: queryLocation }).then(results => {
                if (results && results.length > 0) {
                    map.flyTo([results[0].y, results[0].x], fallbackZoom, { duration: 1.5 });
                }
            }).catch(console.error);
        }
    }, [fields, filters, map]);

    return null;
};

const FarmMap = () => {
    const [activeLayer, setActiveLayer] = useState('hybrid'); // satellite, hybrid, ndvi, moisture
    const [fields, setFields] = useState([]);
    const [isDrawing, setIsDrawing] = useState(false);
    const [currentPoints, setCurrentPoints] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);
    
    // Filters State
    const [filters, setFilters] = useState({
        district: 'All',
        village: 'All',
        crop: 'All',
        season: 'All',
        size: 'All'
    });

    const tnDistricts = [
        "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram", "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tirupattur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar"
    ];

    // Cascading Filter Handler
    const handleFilterChange = (key, value) => {
        setFilters(prev => {
            const newFilters = { ...prev, [key]: value };
            // Cascade reset child options
            if (key === 'district') {
                newFilters.village = 'All';
                newFilters.crop = 'All';
                newFilters.season = 'All';
            } else if (key === 'village') {
                newFilters.crop = 'All';
                newFilters.season = 'All';
            } else if (key === 'crop') {
                newFilters.season = 'All';
            }
            return newFilters;
        });
    };

    // Derived dynamic options based on cascading
    const availableFieldsForVillage = fields.filter(f => filters.district === 'All' || f.user?.district === filters.district);
    const uniqueVillages = [...new Set(availableFieldsForVillage.map(f => f.user?.address).filter(Boolean))];

    const availableFieldsForSeason = availableFieldsForVillage.filter(f => filters.crop === 'All' || f.crop?.name === filters.crop);
    const uniqueSeasons = ["Kharif (Monsoon)", "Rabi (Winter)", "Zaid (Summer)", "All-Year"];

    // Default position (Madurai, Tamil Nadu as placeholder)
    const position = [9.9252, 78.1198];

    // Fetch fields on load
    useEffect(() => {
        const loadFields = async () => {
            try {
                const { data } = await fetchAllFields();
                setFields(data);
            } catch (error) {
                console.error("Failed to load fields", error);
            }
        };
        loadFields();
    }, []);

    // Mock data for simulated NDVI overlay
    const getFieldColor = () => {
        if (activeLayer === 'ndvi') return { color: 'green', fillColor: '#00ff00', fillOpacity: 0.5 }; // Healthy vegetation
        if (activeLayer === 'moisture') return { color: 'blue', fillColor: '#0000ff', fillOpacity: 0.4 }; // High moisture
        return { color: 'white', fillColor: 'transparent', fillOpacity: 0.1 }; // Standard view
    };

    const filteredFields = useMemo(() => {
        return fields.filter(field => {
            const userDistrict = field.user?.district?.trim().toLowerCase();
            const filterDistrict = filters.district?.trim().toLowerCase();
            const districtMatch = filters.district === 'All' || userDistrict === filterDistrict;

            const userVillage = field.user?.address?.trim().toLowerCase();
            const filterVillage = filters.village?.trim().toLowerCase();
            const villageMatch = filters.village === 'All' || userVillage === filterVillage;

            const cropName = field.crop?.name?.trim().toLowerCase();
            const filterCrop = filters.crop?.trim().toLowerCase();
            const cropMatch = filters.crop === 'All' || cropName === filterCrop;

            const cropSeason = field.crop?.season?.trim().toLowerCase();
            const filterSeason = filters.season?.trim().toLowerCase();
            const seasonMatch = filters.season === 'All' || cropSeason === filterSeason;
            
            let sizeMatch = true;
            if (filters.size !== 'All') {
                const area = Number(field.area) || 0;
                if (filters.size === '< 1 Acre') sizeMatch = area < 1;
                else if (filters.size === '1 - 5 Acres') sizeMatch = area >= 1 && area <= 5;
                else if (filters.size === '> 5 Acres') sizeMatch = area > 5;
            }

            return districtMatch && villageMatch && cropMatch && seasonMatch && sizeMatch;
        });
    }, [fields, filters]);

    // Live Map Analytics
    const totalLands = filteredFields.length;
    const totalArea = filteredFields.reduce((sum, f) => sum + (Number(f.area) || 0), 0);
    
    let mostPlantedCrop = "N/A";
    let maxCropCount = 0;
    
    const cropCounts = {};
    filteredFields.forEach(f => {
        if (f.crop && f.crop.name) {
            cropCounts[f.crop.name] = (cropCounts[f.crop.name] || 0) + 1;
        }
    });
    
    for (const [crop, count] of Object.entries(cropCounts)) {
        if (count > maxCropCount) {
            maxCropCount = count;
            mostPlantedCrop = crop;
        }
    }

    const MapClickHandler = () => {
        useMapEvents({
            click(e) {
                if (isDrawing) {
                    setCurrentPoints([...currentPoints, [e.latlng.lat, e.latlng.lng]]);
                }
            },
        });
        return null;
    };

    const [tempArea, setTempArea] = useState(0);

    const finishDrawing = () => {
        if (currentPoints.length > 2) {
            // Convert sq meters to acres (1 sq meter = 0.000247105 acres)
            const areaInSqMeters = L.GeometryUtil ? L.GeometryUtil.geodesicArea(currentPoints) : 0;
            const areaInAcres = (areaInSqMeters * 0.000247105).toFixed(2);
            setTempArea(areaInAcres);
            setIsModalOpen(true);
        } else {
            alert("A field must have at least 3 points.");
        }
    };

    const handleSaveField = async (formData) => {
        try {
            const newField = {
                name: formData.name,
                boundary: currentPoints,
                area: formData.area, // Area is now in Acres
                waterResource: formData.waterResource,
                crop: {
                    name: formData.cropName,
                    variety: formData.variety,
                    season: formData.season,
                    plantingDate: formData.plantingDate,
                    stage: formData.stage
                }
            };

            const { data } = await saveField(newField);
            setFields([...fields, data]);
            setCurrentPoints([]);
            setIsDrawing(false);
            setIsModalOpen(false);
        } catch (error) {
            alert("Failed to save field");
            console.error(error);
        }
    };

    return (
        <div className="h-[calc(100vh-64px)] relative">
            <FieldFormModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setCurrentPoints([]); setIsDrawing(false); }}
                onSave={handleSaveField}
                fieldArea={tempArea}
            />

            {/* Mobile Filter Toggle Button */}
            <button
                className="md:hidden absolute top-4 left-4 z-[1001] bg-white p-3 rounded-full shadow-lg border border-gray-200 text-primary-600 font-bold flex items-center justify-center hover:bg-gray-50 focus:outline-none"
                onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                title="Toggle Filters & Tools"
            >
                <FaLayerGroup size={20} />
            </button>

            {/* Unified Tools & Filters (Top Left Box) */}
            <div className={`absolute top-16 md:top-4 left-4 z-[1000] bg-white/95 backdrop-blur-md p-4 rounded-xl shadow-xl w-[calc(100vw-32px)] sm:w-72 border border-gray-100 flex-col gap-3 max-h-[80vh] overflow-y-auto transition-transform duration-300 md:flex ${isFiltersOpen ? 'flex translate-x-0' : 'hidden md:translate-x-0'}`}>
                <div className="flex items-center justify-between text-primary-600 font-bold border-b pb-2">
                    <div className="flex items-center">
                        <FaSearch className="mr-2" /> Map Filters
                    </div>
                    <button 
                        className="md:hidden text-gray-400 hover:text-red-500 text-xl font-bold leading-none"
                        onClick={() => setIsFiltersOpen(false)}
                    >
                        &times;
                    </button>
                </div>
                
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase">District</label>
                    <select 
                        value={filters.district}
                        onChange={(e) => handleFilterChange('district', e.target.value)}
                        className="p-2 border rounded-md text-sm bg-gray-50 focus:ring-primary-500 font-medium w-full"
                    >
                        <option value="All">All Districts</option>
                        {tnDistricts.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase">Village / City</label>
                    <select 
                        value={filters.village}
                        onChange={(e) => handleFilterChange('village', e.target.value)}
                        className="p-2 border rounded-md text-sm bg-gray-50 focus:ring-primary-500 font-medium w-full"
                    >
                        <option value="All">All Villages</option>
                        {uniqueVillages.map(v => <option key={v} value={v}>{v}</option>)}
                    </select>
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase">Crop</label>
                    <select 
                        value={filters.crop}
                        onChange={(e) => handleFilterChange('crop', e.target.value)}
                        className="p-2 border rounded-md text-sm bg-gray-50 focus:ring-primary-500 font-medium w-full"
                    >
                        <option value="All">All Crops</option>
                        {PREDEFINED_CROPS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase">Season</label>
                    <select 
                        value={filters.season}
                        onChange={(e) => handleFilterChange('season', e.target.value)}
                        className="p-2 border rounded-md text-sm bg-gray-50 focus:ring-primary-500 font-medium w-full"
                    >
                        <option value="All">All Seasons</option>
                        {uniqueSeasons.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase">Area Size</label>
                    <select 
                        value={filters.size}
                        onChange={(e) => handleFilterChange('size', e.target.value)}
                        className="p-2 border rounded-md text-sm bg-gray-50 focus:ring-primary-500 font-medium w-full"
                    >
                        <option value="All">Any Size</option>
                        <option value="< 1 Acre">&lt; 1 Acre</option>
                        <option value="1 - 5 Acres">1 - 5 Acres</option>
                        <option value="> 5 Acres">&gt; 5 Acres</option>
                    </select>
                </div>

                <div className="border-t border-gray-200 my-2"></div>

                <div className="flex flex-col gap-2">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Map Tools</h3>
                    {!isDrawing ? (
                        <button
                            onClick={() => setIsDrawing(true)}
                            className="flex items-center justify-center bg-primary-600 text-white px-4 py-2.5 rounded-lg text-sm font-bold shadow hover:bg-primary-700 transition w-full"
                        >
                            <FaDrawPolygon className="mr-2" /> Add New Field
                        </button>
                    ) : (
                        <div className="flex flex-col gap-2">
                            <span className="text-xs text-gray-500 text-center">Click on map to add points</span>
                            <button
                                onClick={finishDrawing}
                                className="bg-green-600 text-white px-3 py-2 rounded-lg text-sm font-bold shadow hover:bg-green-700 w-full"
                            >
                                Finish Shape
                            </button>
                            <button
                                onClick={() => { setIsDrawing(false); setCurrentPoints([]); }}
                                className="bg-red-100 text-red-600 px-3 py-2 rounded-lg text-sm font-bold hover:bg-red-200 w-full"
                            >
                                Cancel
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Realtime Analytics Insights Panel */}
            <div className="absolute top-4 right-4 z-[1000] bg-white/95 backdrop-blur-md p-4 rounded-xl shadow-xl border border-gray-100 hidden md:block w-64 pointer-events-auto">
                <h3 className="text-gray-800 font-bold mb-3 flex items-center border-b pb-2">
                    <FaChartPie className="mr-2 text-primary-600" /> Area Insights
                </h3>
                
                <div className="space-y-4">
                    <div className="flex justify-between items-center bg-gray-50 p-2 rounded">
                        <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Total Lands</span>
                        <span className="text-lg font-black text-gray-800">{totalLands}</span>
                    </div>
                    
                    <div className="flex justify-between items-center bg-gray-50 p-2 rounded">
                        <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Total Area</span>
                        <span className="text-lg font-black text-green-600">{totalArea.toFixed(2)} ac</span>
                    </div>

                    <div className="flex flex-col mt-2">
                        <span className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1 px-1">Top Crop</span>
                        <div className="bg-primary-50 border border-primary-100 text-primary-700 text-sm font-bold py-2 px-3 rounded shadow-sm text-center">
                            {mostPlantedCrop} {maxCropCount > 0 && <span className="font-medium text-xs opacity-75 block">{maxCropCount} fields</span>}
                        </div>
                    </div>
                </div>
            </div>

            {/* Map */}
            <MapContainer center={position} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false}>

                {/* Search Field */}
                <SearchField />
                <LocateControl />
                <MapClickHandler />
                
                {/* Auto Zoom to currently filtered fields */}
                <MapBoundsFitter fields={filteredFields} filters={filters} />

                {/* Base Layers */}
                {(activeLayer === 'satellite' || activeLayer === 'hybrid') && (
                    <TileLayer
                        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                        attribution='Tiles &copy; Esri'
                    />
                )}

                {activeLayer === 'hybrid' && (
                    <TileLayer
                        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                        zIndex={100}
                    />
                )}

                {(activeLayer === 'ndvi' || activeLayer === 'moisture') && (
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; OpenStreetMap users'
                    />
                )}

                {/* Drawn Fields */}
                {filteredFields.map((field) => {
                    // Extract a point to display the marker on (using first point of boundary)
                    const markerPos = field.boundary && field.boundary.length > 0 ? field.boundary[0] : null;
                    
                    return (
                        <React.Fragment key={field._id || field.id}>
                            <Polygon
                                positions={field.boundary}
                                pathOptions={getFieldColor()}
                                interactive={false} // Tooltips now via Marker
                            />
                            {markerPos && (
                                <Marker position={markerPos}>
                                    <Popup>
                                        <div className="text-center min-w-[200px]">
                                            <h3 className="font-bold text-lg text-primary-700 capitalize">{field.user?.name || 'Unknown Farmer'}</h3>
                                            <p className="text-sm font-medium mb-2 border-b pb-1 text-gray-500 bg-gray-100 rounded mt-1">{field.name}</p>
                                            
                                            <div className="text-left text-sm space-y-1.5 mt-2 bg-gray-50 p-2 rounded">
                                                <p className="flex justify-between border-b border-gray-200 pb-1">
                                                    <span className="text-gray-600 font-medium">Location:</span> 
                                                    <span className="font-semibold text-gray-800">{field.user?.district || 'N/A'}</span>
                                                </p>
                                                <p className="flex justify-between border-b border-gray-200 pb-1">
                                                    <span className="text-gray-600 font-medium">Crop:</span> 
                                                    <span className="font-semibold text-gray-800">{field.crop?.name || 'N/A'}</span>
                                                </p>
                                                <p className="flex justify-between border-b border-gray-200 pb-1">
                                                    <span className="text-gray-600 font-medium">Season:</span> 
                                                    <span className="font-semibold text-gray-800">{field.crop?.season || 'N/A'}</span>
                                                </p>
                                                <p className="flex justify-between pb-1">
                                                    <span className="text-gray-600 font-medium">Area:</span> 
                                                    <span className="font-semibold text-gray-800">{field.area ? Number(field.area).toFixed(2) : 0} ac</span>
                                                </p>
                                            </div>
                                            
                                            {activeLayer === 'ndvi' && <p className="text-green-600 font-bold mt-2 text-sm bg-green-50 p-1 border border-green-200 rounded">NDVI: 0.85 (Healthy)</p>}
                                            {activeLayer === 'moisture' && <p className="text-blue-600 font-bold mt-2 text-sm bg-blue-50 p-1 border border-blue-200 rounded">Moisture: 45%</p>}
                                        </div>
                                    </Popup>
                                </Marker>
                            )}
                        </React.Fragment>
                    );
                })}

                {/* Drawing Preview */}
                {currentPoints.length > 0 && (
                    <Polygon
                        positions={currentPoints}
                        pathOptions={{ color: 'orange', dashArray: '5, 5', fillColor: 'orange', fillOpacity: 0.2 }}
                    />
                )}
                {currentPoints.map((pos, idx) => (
                    <Marker key={idx} position={pos} />
                ))}

            </MapContainer>
        </div>
    );
};

export default FarmMap;
