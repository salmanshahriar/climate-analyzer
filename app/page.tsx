"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Loader2,
  Cloud,
  Waves,
  Activity,
  Wind,
  Shield,
  Satellite,
  Globe,
  CheckCircle,
  XCircle,
  Clock,
  Search,
} from "lucide-react"

interface Coordinates {
  city: string
  latitude: number
  longitude: number
}

interface WeatherData {
  daily: {
    time: string[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    precipitation_sum: number[]
    wind_speed_10m_max: number[]
    uv_index_max?: number[]
    sunshine_duration?: number[]
    weather_code?: number[]
    wind_direction_10m_dominant?: number[]
    shortwave_radiation_sum?: number[]
  }
  daily_units?: {
    time: string
    temperature_2m_max: string
    temperature_2m_min: string
    precipitation_sum: string
    wind_speed_10m_max: string
    uv_index_max?: string
    sunshine_duration?: string
    weather_code?: string
    wind_direction_10m_dominant?: string
    shortwave_radiation_sum?: string
  }
}

interface EarthquakeData {
  earthquakes: Array<{
    magnitude: number
    place: string
    time: number
    depth: number
    latitude: number
    longitude: number
  }>
}

interface FloodData {
  daily: {
    time: string[]
    river_discharge: number[]
    river_discharge_mean: number[]
    river_discharge_median?: number[]
    river_discharge_max: number[]
    river_discharge_min?: number[]
    river_discharge_p25?: number[]
    river_discharge_p75?: number[]
  }
  daily_units?: {
    time: string
    river_discharge: string
    river_discharge_mean: string
    river_discharge_median?: string
    river_discharge_max: string
    river_discharge_min?: string
    river_discharge_p25?: string
    river_discharge_p75?: string
  }
}

interface AirQualityData {
  hourly: {
    time: string[]
    pm10: number[]
    pm2_5: number[]
    ozone: number[]
    european_aqi: number[]
    carbon_monoxide?: number[]
    nitrogen_dioxide?: number[]
    sulphur_dioxide?: number[]
    dust?: number[]
    uv_index?: number[]
    ammonia?: number[]
  }
  hourly_units?: {
    time: string
    pm10: string
    pm2_5: string
    ozone: string
    european_aqi: string
    carbon_monoxide?: string
    nitrogen_dioxide?: string
    sulphur_dioxide?: string
    dust?: string
    uv_index?: string
    ammonia?: string
  }
}

interface MarineData {
  daily: {
    time: string[]
    wave_height_max: number[]
    wind_wave_height_max?: number[]
    swell_wave_height_max?: number[]
    wave_direction_dominant?: number[]
    wind_wave_direction_dominant?: number[]
    swell_wave_direction_dominant?: number[]
    wave_period_max?: number[]
    wind_wave_period_max?: number[]
    swell_wave_period_max?: (number | null)[]
  }
  daily_units?: {
    time: string
    wave_height_max: string
    wind_wave_height_max?: string
    swell_wave_height_max?: string
    wave_direction_dominant?: string
    wind_wave_direction_dominant?: string
    swell_wave_direction_dominant?: string
    wave_period_max?: string
    wind_wave_period_max?: string
    swell_wave_period_max?: string
  }
}

interface ClimateData {
  daily: {
    time: string[]
    temperature_2m_max_CMCC_CM2_VHR4?: number[]
    temperature_2m_min_CMCC_CM2_VHR4?: number[]
    precipitation_sum_CMCC_CM2_VHR4?: number[]
    wind_speed_10m_mean_CMCC_CM2_VHR4?: number[]
    relative_humidity_2m_mean_CMCC_CM2_VHR4?: number[]
    temperature_2m_max_FGOALS_f3_H?: number[]
    temperature_2m_min_FGOALS_f3_H?: number[]
    precipitation_sum_FGOALS_f3_H?: number[]
    wind_speed_10m_mean_FGOALS_f3_H?: number[]
    relative_humidity_2m_mean_FGOALS_f3_H?: number[]
    temperature_2m_max_HiRAM_SIT_HR?: number[]
    temperature_2m_min_HiRAM_SIT_HR?: number[]
    precipitation_sum_HiRAM_SIT_HR?: number[]
    wind_speed_10m_mean_HiRAM_SIT_HR?: number[]
    relative_humidity_2m_mean_HiRAM_SIT_HR?: number[]
  }
}

interface SatelliteData {
  hourly: {
    time: string[]
    shortwave_radiation?: (number | null)[]
    diffuse_radiation?: (number | null)[]
    direct_radiation?: (number | null)[]
    direct_normal_irradiance?: (number | null)[]
    global_tilted_irradiance?: (number | null)[]
    terrestrial_radiation?: (number | null)[]
  }
  hourly_units?: {
    time: string
    shortwave_radiation?: string
    diffuse_radiation?: string
    direct_radiation?: string
    direct_normal_irradiance?: string
    global_tilted_irradiance?: string
    terrestrial_radiation?: string
  }
}

interface EmergencyResource {
  name: string
  type: string
  latitude: number
  longitude: number
  address: string
  phone: string
}

interface LoadingStatus {
  weather: "pending" | "loading" | "success" | "error"
  earthquakes: "pending" | "loading" | "success" | "error"
  floods: "pending" | "loading" | "success" | "error"
  airQuality: "pending" | "loading" | "success" | "error"
  marine: "pending" | "loading" | "success" | "error"
  climate: "pending" | "loading" | "success" | "error"
  satellite: "pending" | "loading" | "success" | "error"
  emergency: "pending" | "loading" | "success" | "error"
}

export default function ClimateRiskAnalyzer() {
  const [coordinates, setCoordinates] = useState<{
    lat: number
    lon: number
  } | null>(null)
  const [cityName, setCityName] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [suggestions, setSuggestions] = useState<Array<{
    lat: number
    lon: number
    display_name: string
    place_name: string
  }>>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [inputCity, setInputCity] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [apiQueue, setApiQueue] = useState<string[]>([])
  const [completedApis, setCompletedApis] = useState<string[]>([])
  const [failedApis, setFailedApis] = useState<string[]>([])
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null)
  const [earthquakeData, setEarthquakeData] = useState<EarthquakeData | null>(
    null
  )
  const [floodData, setFloodData] = useState<FloodData | null>(null)
  const [airQualityData, setAirQualityData] = useState<AirQualityData | null>(
    null
  )
  const [marineData, setMarineData] = useState<MarineData | null>(null)
  const [climateData, setClimateData] = useState<ClimateData | null>(null)
  const [satelliteData, setSatelliteData] = useState<SatelliteData | null>(null)
  const [emergencyData, setEmergencyData] = useState<
    EmergencyResource[] | null
  >(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const [loadingStatus, setLoadingStatus] = useState<LoadingStatus>({
    weather: "pending",
    earthquakes: "pending",
    floods: "pending",
    airQuality: "pending",
    marine: "pending",
    climate: "pending",
    satellite: "pending",
    emergency: "pending",
  })

  const formatPhotonResult = (properties: any) => {
    const parts = []
    if (properties.name) parts.push(properties.name)
    if (properties.street) parts.push(properties.street)
    if (properties.housenumber) parts.push(properties.housenumber)
    if (properties.city) parts.push(properties.city)
    if (properties.state) parts.push(properties.state)
    if (properties.country) parts.push(properties.country)
    return parts.filter(Boolean).join(", ")
  }

  const searchSuggestions = async (query: string) => {
    if (!query.trim() || query.length < 3) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }

    try {
      const response = await fetch(
        `https://photon.komoot.io/api?q=${encodeURIComponent(query)}&limit=5&lang=en`
      )
      const data = await response.json()
      const transformedSuggestions = (data.features || []).map((feature: any) => ({
        lat: feature.geometry.coordinates[1],
        lon: feature.geometry.coordinates[0],
        display_name: formatPhotonResult(feature.properties),
        place_name: feature.properties.name || feature.properties.street || "Unknown",
      }))
      setSuggestions(transformedSuggestions)
      setShowSuggestions(true)
    } catch (error) {
      console.error("Photon suggestions error:", error)
    }
  }

  const searchLocation = async (query?: string) => {
    const searchTerm = query || searchQuery
    if (!searchTerm.trim()) return

    setIsSearching(true)
    setShowSuggestions(false)
    try {
      const response = await fetch(
        `https://photon.komoot.io/api?q=${encodeURIComponent(searchTerm)}&limit=1&lang=en`
      )
      const data = await response.json()
      if (data.features?.length) {
        const feature = data.features[0]
        const lat = feature.geometry.coordinates[1]
        const lon = feature.geometry.coordinates[0]
        const display_name = formatPhotonResult(feature.properties)
        
        setCoordinates({ lat, lon })
        setCityName(display_name)
        setSearchQuery(feature.properties.name || feature.properties.street || searchTerm)
        
        await handleAnalyzeWithCoordinates(lat, lon)
      } else {
        setError("Location not found. Please try a different search term.")
      }
    } catch (error) {
      console.error("Photon search error:", error)
      setError("Search failed. Please try again.")
    } finally {
      setIsSearching(false)
    }
  }

  const selectLocation = (suggestion: { lat: number; lon: number; display_name: string; place_name: string }) => {
    const { lat, lon, display_name } = suggestion
    setCoordinates({ lat, lon })
    setCityName(display_name)
    setSearchQuery(suggestion.place_name)
    setSuggestions([])
    setShowSuggestions(false)
    handleAnalyzeWithCoordinates(lat, lon)
  }

  const getCoordinates = async (cityName: string) => {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        cityName
      )}&format=json&limit=1`,
      {
        headers: { "User-Agent": "ClimateRiskTool/1.0" },
      }
    )
    const data = await response.json()
    if (!data || !Array.isArray(data) || data.length === 0) {
      throw new Error(`City '${cityName}' not found`)
    }
    return {
      city: cityName,
      latitude: Number.parseFloat(data[0]?.lat || "0"),
      longitude: Number.parseFloat(data[0]?.lon || "0"),
    }
  }

  const withTimeout = async <T,>(
    promise: Promise<T>,
    timeoutMs = 5000
  ): Promise<T> => {
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error("Request timeout")), timeoutMs)
    })
    return Promise.race([promise, timeoutPromise])
  }

  const updateLoadingStatus = (
    key: keyof LoadingStatus,
    status: LoadingStatus[keyof LoadingStatus]
  ) => {
    setLoadingStatus((prev) => ({ ...prev, [key]: status }))
  }

  const getFullWeatherForecast = async (lat: number, lon: number) => {
    updateLoadingStatus("weather", "loading")
    try {
      const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        daily:
          "temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,uv_index_max,sunshine_duration,weather_code,wind_direction_10m_dominant,shortwave_radiation_sum",
        forecast_days: "7",
        timezone: "auto",
      })
      const response = await withTimeout(
        fetch(`https://api.open-meteo.com/v1/forecast?${params}`)
      )
      const data = await response.json()
      updateLoadingStatus("weather", "success")
      return data
    } catch (error) {
      updateLoadingStatus("weather", "error")
      throw error
    }
  }

  const getEarthquakeData = async (lat: number, lon: number) => {
    updateLoadingStatus("earthquakes", "loading")
    try {
      const endDate = new Date()
      const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000)

      const params = new URLSearchParams({
        format: "geojson",
        starttime: startDate.toISOString().split("T")[0],
        endtime: endDate.toISOString().split("T")[0],
        latitude: lat.toString(),
        longitude: lon.toString(),
        maxradiuskm: "100",
        minmagnitude: "1.0",
        orderby: "time",
      })

      const response = await withTimeout(
        fetch(`https://earthquake.usgs.gov/fdsnws/event/1/query?${params}`)
      )
      const data = await response.json()

      const earthquakes =
        data?.features?.map((feature: any) => ({
          magnitude: feature?.properties?.mag || 0,
          place: feature?.properties?.place || "Unknown location",
          time: feature?.properties?.time || Date.now(),
          depth: feature?.geometry?.coordinates?.[2] || 0,
          latitude: feature?.geometry?.coordinates?.[1] || 0,
          longitude: feature?.geometry?.coordinates?.[0] || 0,
        })) || []

      updateLoadingStatus("earthquakes", "success")
      return { earthquakes }
    } catch (error) {
      updateLoadingStatus("earthquakes", "error")
      throw error
    }
  }

  const getFullFloodData = async (lat: number, lon: number) => {
    updateLoadingStatus("floods", "loading")
    try {
      const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        daily:
          "river_discharge,river_discharge_mean,river_discharge_median,river_discharge_max,river_discharge_min,river_discharge_p25,river_discharge_p75",
        forecast_days: "7",
      })
      const response = await withTimeout(
        fetch(`https://flood-api.open-meteo.com/v1/flood?${params}`)
      )
      const data = await response.json()
      updateLoadingStatus("floods", "success")
      return data
    } catch (error) {
      updateLoadingStatus("floods", "error")
      throw error
    }
  }

  const getFullAirQualityData = async (lat: number, lon: number) => {
    updateLoadingStatus("airQuality", "loading")
    try {
      const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        hourly:
          "pm10,pm2_5,ozone,european_aqi,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,dust,uv_index,ammonia",
        forecast_days: "3",
      })
      const response = await withTimeout(
        fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${params}`)
      )
      const data = await response.json()
      updateLoadingStatus("airQuality", "success")
      return data
    } catch (error) {
      updateLoadingStatus("airQuality", "error")
      throw error
    }
  }

  const getMarineData = async (lat: number, lon: number) => {
    updateLoadingStatus("marine", "loading")
    try {
      const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        daily:
          "wave_height_max,wind_wave_height_max,swell_wave_height_max,wave_direction_dominant,wind_wave_direction_dominant,swell_wave_direction_dominant,wave_period_max,wind_wave_period_max,swell_wave_period_max",
        forecast_days: "7",
      })
      const response = await withTimeout(
        fetch(`https://marine-api.open-meteo.com/v1/marine?${params}`)
      )
      const data = await response.json()
      updateLoadingStatus("marine", "success")
      return data
    } catch (error) {
      updateLoadingStatus("marine", "error")
      throw error
    }
  }

  const getClimateData = async (lat: number, lon: number) => {
    updateLoadingStatus("climate", "loading")
    try {
      const currentYear = new Date().getFullYear()
      const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        start_date: `${currentYear - 5}-01-01`,
        end_date: `${currentYear + 5}-12-31`,
        models: "CMCC_CM2_VHR4,FGOALS_f3_H,HiRAM_SIT_HR",
        daily:
          "temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_mean,relative_humidity_2m_mean",
      })
      const response = await withTimeout(
        fetch(`https://climate-api.open-meteo.com/v1/climate?${params}`)
      )
      const data = await response.json()
      updateLoadingStatus("climate", "success")
      return data
    } catch (error) {
      updateLoadingStatus("climate", "error")
      throw error
    }
  }

  const getSatelliteData = async (lat: number, lon: number) => {
    updateLoadingStatus("satellite", "loading")
    try {
      const today = new Date().toISOString().split("T")[0]
      const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        start_date: today,
        end_date: today,
        hourly:
          "shortwave_radiation,diffuse_radiation,direct_radiation,direct_normal_irradiance,global_tilted_irradiance,terrestrial_radiation",
        models: "satellite_radiation_seamless",
      })
      const response = await withTimeout(
        fetch(`https://satellite-api.open-meteo.com/v1/archive?${params}`)
      )
      const data = await response.json()
      updateLoadingStatus("satellite", "success")
      return data
    } catch (error) {
      updateLoadingStatus("satellite", "error")
      throw error
    }
  }

  const getEmergencyResources = async (lat: number, lon: number) => {
    updateLoadingStatus("emergency", "loading")
    try {
      const query = `
        [out:json][timeout:25];
        (
          node["amenity"="hospital"](around:15000,${lat},${lon});
          node["amenity"="fire_station"](around:15000,${lat},${lon});
          node["amenity"="police"](around:15000,${lat},${lon});
          way["amenity"="hospital"](around:15000,${lat},${lon});
          way["amenity"="fire_station"](around:15000,${lat},${lon});
          way["amenity"="police"](around:15000,${lat},${lon});
        );
        out center meta;
      `

      const response = await withTimeout(
        fetch("https://overpass-api.de/api/interpreter", {
          method: "POST",
          headers: {
            "Content-Type": "text/plain",
          },
          body: query,
        }),
        10000
      )

      if (!response.ok) {
        throw new Error(`Overpass API error: ${response.status}`)
      }

      const data = await response.json()

      const resources =
        data.elements
          ?.map((element: any) => {
            const lat = element.lat || (element.center && element.center.lat)
            const lon = element.lon || (element.center && element.center.lon)

            return {
              id: element.id,
              name:
                element.tags?.name ||
                element.tags?.["name:en"] ||
                `${element.tags?.amenity || "Unknown"} facility`,
              type: element.tags?.amenity,
              latitude: lat,
              longitude: lon,
              address:
                [
                  element.tags?.["addr:housenumber"],
                  element.tags?.["addr:street"],
                  element.tags?.["addr:city"],
                ]
                  .filter(Boolean)
                  .join(", ") || "Address not available",
              phone: element.tags?.phone || "Phone not available",
              emergency: element.tags?.emergency || "no",
              healthcare: element.tags?.healthcare,
              speciality: element.tags?.["healthcare:speciality"],
            }
          })
          .filter((resource: any) => resource.latitude && resource.longitude) ||
        []

      updateLoadingStatus("emergency", "success")
      return resources
    } catch (error) {
      console.error("Emergency API error:", error)
      updateLoadingStatus("emergency", "error")
      throw error
    }
  }

  const handleAnalyzeWithCoordinates = async (lat: number, lon: number) => {
    setLoading(true)
    setError("")

    setWeatherData(null)
    setEarthquakeData(null)
    setFloodData(null)
    setAirQualityData(null)
    setMarineData(null)
    setClimateData(null)
    setSatelliteData(null)
    setEmergencyData(null)

    setLoadingStatus({
      weather: "pending",
      earthquakes: "pending",
      floods: "pending",
      airQuality: "pending",
      marine: "pending",
      climate: "pending",
      satellite: "pending",
      emergency: "pending",
    })

    try {
      const apiQueue = [
        {
          name: "weather",
          fn: () => getFullWeatherForecast(lat, lon),
          setter: setWeatherData,
        },
        {
          name: "earthquakes",
          fn: () => getEarthquakeData(lat, lon),
          setter: setEarthquakeData,
        },
        {
          name: "floods",
          fn: () => getFullFloodData(lat, lon),
          setter: setFloodData,
        },
        {
          name: "airQuality",
          fn: () => getFullAirQualityData(lat, lon),
          setter: setAirQualityData,
        },
        {
          name: "marine",
          fn: () => getMarineData(lat, lon),
          setter: setMarineData,
        },
        {
          name: "climate",
          fn: () => getClimateData(lat, lon),
          setter: setClimateData,
        },
        {
          name: "satellite",
          fn: () => getSatelliteData(lat, lon),
          setter: setSatelliteData,
        },
        {
          name: "emergency",
          fn: () => getEmergencyResources(lat, lon),
          setter: setEmergencyData,
        },
      ]

      for (const api of apiQueue) {
        try {
          const result = await api.fn()
          api.setter(result)
        } catch (error) {
          console.error(`${api.name} API failed:`, error)
          api.setter(null)
        }
        await new Promise((resolve) => setTimeout(resolve, 200))
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleAnalyze = async () => {
    if (!cityName.trim()) return

    setLoading(true)
    setError("")

    try {
      const coords = await getCoordinates(cityName)
      setCoordinates({
        lat: coords.latitude,
        lon: coords.longitude,
      })
      await handleAnalyzeWithCoordinates(coords.latitude, coords.longitude)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  const getAQILevel = (aqi: number) => {
    if (!aqi || aqi <= 20) return { level: "Good", color: "bg-green-500" }
    if (aqi <= 40) return { level: "Fair", color: "bg-yellow-500" }
    if (aqi <= 60) return { level: "Moderate", color: "bg-orange-500" }
    if (aqi <= 80) return { level: "Poor", color: "bg-red-500" }
    return { level: "Very Poor", color: "bg-purple-500" }
  }

  const getWaveRiskLevel = (height: number) => {
    if (!height || height <= 1) return { level: "Low", color: "bg-green-500" }
    if (height <= 2.5) return { level: "Moderate", color: "bg-yellow-500" }
    if (height <= 4) return { level: "High", color: "bg-orange-500" }
    return { level: "Extreme", color: "bg-red-500" }
  }

  const getLoadingProgress = () => {
    const statuses = Object.values(loadingStatus)
    const completed = statuses.filter(
      (status) => status === "success" || status === "error"
    ).length
    return (completed / statuses.length) * 100
  }

  const getStatusIcon = (status: LoadingStatus[keyof LoadingStatus]) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "error":
        return <XCircle className="h-4 w-4 text-red-500" />
      case "loading":
        return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-400" />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-2 sm:p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 my-2">
            Climate Analyzer
          </h1>
        </div>

        <Card className="mb-6 sm:mb-8">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              Location Input
            </CardTitle>
            <CardDescription className="text-sm">
              Enter a city name
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              <div className="relative">
                <div className="relative">
                  <Input
                    placeholder="Search for a place..."
                    value={searchQuery}
                    onChange={(e) => {
                      const value = e.target.value
                      setSearchQuery(value)
                      searchSuggestions(value)
                    }}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") searchLocation()
                      if (e.key === "Escape") setShowSuggestions(false)
                    }}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                    className="flex-1 text-base pr-10"
                  />
                  <button
                    onClick={() => searchLocation()}
                    disabled={isSearching || !searchQuery.trim()}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-blue-600 transition-colors duration-200 disabled:opacity-50"
                    title="Search location"
                    aria-label="Search location"
                  >
                    {isSearching ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Search className="w-5 h-5" />
                    )}
                  </button>
                </div>
                
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-md shadow-lg max-h-64 overflow-y-auto mt-1 z-50">
                    {suggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => selectLocation(suggestion)}
                        className="w-full text-left px-4 py-3 hover:bg-blue-50 text-sm border-b border-gray-100 last:border-b-0 focus:outline-none focus:bg-blue-50 transition-colors first:rounded-t-md last:rounded-b-md"
                        aria-label={`Select ${suggestion.place_name}`}
                      >
                        <div className="font-medium text-gray-800 truncate">{suggestion.place_name}</div>
                        <div className="text-xs text-gray-500 truncate mt-0.5">{suggestion.display_name}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              {error && <p className="text-red-600 text-sm">{error}</p>}
              
              {coordinates && (
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-xs sm:text-sm text-blue-800 break-words">
                    <strong>{cityName}</strong> - Lat:{" "}
                    {coordinates.lat.toFixed(4)}, Lon:{" "}
                    {coordinates.lon.toFixed(4)}
                  </p>
                </div>
              )}
            </div>

            {loading && (
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span>Loading APIs...</span>
                  <span>{Math.round(getLoadingProgress())}%</span>
                </div>
                <Progress value={getLoadingProgress()} className="w-full" />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="flex items-center gap-1">
                    {getStatusIcon(loadingStatus.weather)}
                    <span>Weather</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(loadingStatus.earthquakes)}
                    <span>Earthquakes</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(loadingStatus.floods)}
                    <span>Floods</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(loadingStatus.airQuality)}
                    <span>Air Quality</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(loadingStatus.marine)}
                    <span>Marine</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(loadingStatus.climate)}
                    <span>Climate</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(loadingStatus.satellite)}
                    <span>Satellite</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(loadingStatus.emergency)}
                    <span>Emergency</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4 sm:space-y-6">
          <Tabs defaultValue="weather" className="space-y-4 sm:space-y-6">
            <div className="w-full overflow-x-auto scrollbar-hide shadow-md rounded-lg">
              <TabsList className="inline-flex h-auto w-max min-w-full bg-muted p-1 rounded-lg">
                <TabsTrigger
                  value="weather"
                  className="flex flex-col items-center gap-1 px-2 py-2 min-w-[60px] text-xs bg-transparent data-[state=active]:!bg-white data-[state=active]:!text-black data-[state=active]:border-transparent data-[state=active]:shadow-none"
                >
                  <Cloud className="h-3 w-3" />
                  <span>Weather</span>
                </TabsTrigger>
                <TabsTrigger
                  value="earthquakes"
                  className="flex flex-col items-center gap-1 px-2 py-2 min-w-[60px] text-xs bg-transparent data-[state=active]:!bg-white data-[state=active]:!text-black data-[state=active]:border-transparent data-[state=active]:shadow-none"
                >
                  <Activity className="h-3 w-3" />
                  <span>Quakes</span>
                </TabsTrigger>
                <TabsTrigger
                  value="floods"
                  className="flex flex-col items-center gap-1 px-2 py-2 min-w-[60px] text-xs bg-transparent data-[state=active]:!bg-white data-[state=active]:!text-black data-[state=active]:border-transparent data-[state=active]:shadow-none"
                >
                  <Waves className="h-3 w-3" />
                  <span>Floods</span>
                </TabsTrigger>
                <TabsTrigger
                  value="air-quality"
                  className="flex flex-col items-center gap-1 px-2 py-2 min-w-[60px] text-xs bg-transparent data-[state=active]:!bg-white data-[state=active]:!text-black data-[state=active]:border-transparent data-[state=active]:shadow-none"
                >
                  <Wind className="h-3 w-3" />
                  <span>Air</span>
                </TabsTrigger>
                <TabsTrigger
                  value="marine"
                  className="flex flex-col items-center gap-1 px-2 py-2 min-w-[60px] text-xs bg-transparent data-[state=active]:!bg-white data-[state=active]:!text-black data-[state=active]:border-transparent data-[state=active]:shadow-none"
                >
                  <Waves className="h-3 w-3" />
                  <span>Marine</span>
                </TabsTrigger>
                <TabsTrigger
                  value="climate"
                  className="flex flex-col items-center gap-1 px-2 py-2 min-w-[60px] text-xs bg-transparent data-[state=active]:!bg-white data-[state=active]:!text-black data-[state=active]:border-transparent data-[state=active]:shadow-none"
                >
                  <Globe className="h-3 w-3" />
                  <span>Climate</span>
                </TabsTrigger>
                <TabsTrigger
                  value="satellite"
                  className="flex flex-col items-center gap-1 px-2 py-2 min-w-[60px] text-xs bg-transparent data-[state=active]:!bg-white data-[state=active]:!text-black data-[state=active]:border-transparent data-[state=active]:shadow-none"
                >
                  <Satellite className="h-3 w-3" />
                  <span>Solar</span>
                </TabsTrigger>
                <TabsTrigger
                  value="emergency"
                  className="flex flex-col items-center gap-1 px-2 py-2 min-w-[60px] text-xs bg-transparent data-[state=active]:!bg-white data-[state=active]:!text-black data-[state=active]:border-transparent data-[state=active]:shadow-none"
                >
                  <Shield className="h-3 w-3" />
                  <span>Emergency</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="weather" className="space-y-4">
              {loadingStatus.weather === "loading" ? (
                <Card className="p-6">
                  <div className="text-center text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                    Loading weather data...
                  </div>
                </Card>
              ) : loadingStatus.weather === "error" ? (
                <Card className="p-6">
                  <div className="text-center text-red-600">
                    Failed to load weather data
                  </div>
                </Card>
              ) : weatherData ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {weatherData.daily?.time?.map(
                    (date: string, index: number) => (
                      <Card key={date} className="p-4">
                        <h4 className="font-semibold mb-2">
                          {new Date(date).toLocaleDateString()}
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Max Temp:</span>
                            <span className="font-medium">
                              {weatherData.daily.temperature_2m_max?.[index] ||
                                "N/A"}
                              °C
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Min Temp:</span>
                            <span className="font-medium">
                              {weatherData.daily.temperature_2m_min?.[index] ||
                                "N/A"}
                              °C
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Precipitation:</span>
                            <span className="font-medium">
                              {weatherData.daily.precipitation_sum?.[index] ||
                                0}
                              mm
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Wind Speed:</span>
                            <span className="font-medium">
                              {weatherData.daily.wind_speed_10m_max?.[index] ||
                                "N/A"}{" "}
                              km/h
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>UV Index:</span>
                            <span className="font-medium">
                              {weatherData.daily.uv_index_max?.[index] || "N/A"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Sunshine:</span>
                            <span className="font-medium">
                              {Math.round(
                                (weatherData.daily.sunshine_duration?.[index] ||
                                  0) / 3600
                              )}
                              h
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Solar Radiation:</span>
                            <span className="font-medium">
                              {weatherData.daily.shortwave_radiation_sum?.[
                                index
                              ] || "N/A"}{" "}
                              MJ/m²
                            </span>
                          </div>
                        </div>
                      </Card>
                    )
                  )}
                </div>
              ) : (
                <Card className="p-6">
                  <div className="text-center text-muted-foreground">
                    Enter a city name to get weather data
                  </div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="earthquakes" className="space-y-4">
              {loadingStatus.earthquakes === "loading" ? (
                <Card className="p-6">
                  <div className="text-center text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                    Loading earthquake data...
                  </div>
                </Card>
              ) : loadingStatus.earthquakes === "error" ? (
                <Card className="p-6">
                  <div className="text-center text-red-600">
                    Failed to load earthquake data
                  </div>
                </Card>
              ) : earthquakeData ? (
                <Card className="p-4 sm:p-6">
                  <h4 className="font-semibold mb-4">Recent Earthquakes</h4>
                  {earthquakeData.earthquakes.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full text-sm divide-y divide-gray-200">
                        <thead>
                          <tr>
                            <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Magnitude
                            </th>
                            <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Place
                            </th>
                            <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Time
                            </th>
                            <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Depth (km)
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {earthquakeData.earthquakes.map(
                            (earthquake, index) => (
                              <tr key={index}>
                                <td className="px-2 py-4 whitespace-nowrap">
                                  {earthquake.magnitude.toFixed(1)}
                                </td>
                                <td className="px-2 py-4 whitespace-nowrap">
                                  {earthquake.place}
                                </td>
                                <td className="px-2 py-4 whitespace-nowrap">
                                  {new Date(earthquake.time).toLocaleString()}
                                </td>
                                <td className="px-2 py-4 whitespace-nowrap">
                                  {earthquake.depth.toFixed(1)}
                                </td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-center text-gray-500">
                      No recent earthquakes found in this area.
                    </p>
                  )}
                </Card>
              ) : (
                <Card className="p-6">
                  <div className="text-center text-muted-foreground">
                    Enter a city name to get earthquake data
                  </div>
                </Card>
              )}
            </TabsContent>

            {/* Adding remaining TabsContent components for all other tabs */}
            <TabsContent value="floods" className="space-y-4">
              {loadingStatus.floods === "loading" ? (
                <Card className="p-6">
                  <div className="text-center text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                    Loading flood data...
                  </div>
                </Card>
              ) : loadingStatus.floods === "error" ? (
                <Card className="p-6">
                  <div className="text-center text-red-600">
                    Failed to load flood data
                  </div>
                </Card>
              ) : floodData ? (
                <Card className="p-4 sm:p-6">
                  <h4 className="font-semibold mb-4">River Discharge</h4>
                  {floodData.daily?.time?.map((date, index) => (
                    <div key={date} className="mb-3">
                      <p className="text-sm font-medium">{formatDate(date)}</p>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <p>Discharge:</p>
                          <p className="font-semibold">
                            {floodData.daily.river_discharge?.[index]}{" "}
                            {floodData.daily_units?.river_discharge}
                          </p>
                        </div>
                        <div>
                          <p>Mean Discharge:</p>
                          <p className="font-semibold">
                            {floodData.daily.river_discharge_mean?.[index]}{" "}
                            {floodData.daily_units?.river_discharge_mean}
                          </p>
                        </div>
                        <div>
                          <p>Max Discharge:</p>
                          <p className="font-semibold">
                            {floodData.daily.river_discharge_max?.[index]}{" "}
                            {floodData.daily_units?.river_discharge_max}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </Card>
              ) : (
                <Card className="p-6">
                  <div className="text-center text-muted-foreground">
                    Enter a city name to get flood data
                  </div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="air-quality" className="space-y-4">
              {loadingStatus.airQuality === "loading" ? (
                <Card className="p-6">
                  <div className="text-center text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                    Loading air quality data...
                  </div>
                </Card>
              ) : loadingStatus.airQuality === "error" ? (
                <Card className="p-6">
                  <div className="text-center text-red-600">
                    Failed to load air quality data
                  </div>
                </Card>
              ) : airQualityData ? (
                <Card className="p-4 sm:p-6">
                  <h4 className="font-semibold mb-4">Air Quality</h4>
                  {airQualityData.hourly?.time
                    ?.slice(0, 24)
                    .map((time, index) => {
                      const aqi = airQualityData.hourly.european_aqi?.[index]
                      const aqiLevel = getAQILevel(aqi)

                      return (
                        <div key={time} className="mb-3">
                          <p className="text-sm font-medium">
                            {new Date(time).toLocaleString()}
                          </p>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <p>PM10:</p>
                              <p className="font-semibold">
                                {airQualityData.hourly.pm10?.[index]}{" "}
                                {airQualityData.hourly_units?.pm10}
                              </p>
                            </div>
                            <div>
                              <p>PM2.5:</p>
                              <p className="font-semibold">
                                {airQualityData.hourly.pm2_5?.[index]}{" "}
                                {airQualityData.hourly_units?.pm2_5}
                              </p>
                            </div>
                            <div>
                              <p>Ozone:</p>
                              <p className="font-semibold">
                                {airQualityData.hourly.ozone?.[index]}{" "}
                                {airQualityData.hourly_units?.ozone}
                              </p>
                            </div>
                            <div>
                              <p>AQI:</p>
                              <Badge
                                className={`font-semibold ${aqiLevel.color}`}
                              >
                                {aqiLevel.level} ({aqi})
                              </Badge>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                </Card>
              ) : (
                <Card className="p-6">
                  <div className="text-center text-muted-foreground">
                    Enter a city name to get air quality data
                  </div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="marine" className="space-y-4">
              {loadingStatus.marine === "loading" ? (
                <Card className="p-6">
                  <div className="text-center text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                    Loading marine data...
                  </div>
                </Card>
              ) : loadingStatus.marine === "error" ? (
                <Card className="p-6">
                  <div className="text-center text-red-600">
                    Failed to load marine data
                  </div>
                </Card>
              ) : marineData ? (
                <Card className="p-4 sm:p-6">
                  <h4 className="font-semibold mb-4">Marine Conditions</h4>
                  {marineData.daily?.time?.map((date, index) => {
                    const waveHeight = marineData.daily.wave_height_max?.[index]
                    const waveRisk = getWaveRiskLevel(waveHeight)

                    return (
                      <div key={date} className="mb-3">
                        <p className="text-sm font-medium">
                          {formatDate(date)}
                        </p>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <p>Wave Height:</p>
                            <p className="font-semibold">
                              {waveHeight}{" "}
                              {marineData.daily_units?.wave_height_max}
                            </p>
                          </div>
                          <div>
                            <p>Wave Risk:</p>
                            <Badge
                              className={`font-semibold ${waveRisk.color}`}
                            >
                              {waveRisk.level}
                            </Badge>
                          </div>
                          <div>
                            <p>Wind Wave Height:</p>
                            <p className="font-semibold">
                              {marineData.daily.wind_wave_height_max?.[index]}{" "}
                              {marineData.daily_units?.wind_wave_height_max}
                            </p>
                          </div>
                          <div>
                            <p>Swell Wave Height:</p>
                            <p className="font-semibold">
                              {marineData.daily.swell_wave_height_max?.[index]}{" "}
                              {marineData.daily_units?.swell_wave_height_max}
                            </p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </Card>
              ) : (
                <Card className="p-6">
                  <div className="text-center text-muted-foreground">
                    Enter a city name to get marine data
                  </div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="climate" className="space-y-4">
              {loadingStatus.climate === "loading" ? (
                <Card className="p-6">
                  <div className="text-center text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                    Loading climate data...
                  </div>
                </Card>
              ) : loadingStatus.climate === "error" ? (
                <Card className="p-6">
                  <div className="text-center text-red-600">
                    Failed to load climate data
                  </div>
                </Card>
              ) : climateData ? (
                <div className="space-y-4">
                  <Card className="p-4 sm:p-6">
                    <h4 className="font-semibold mb-4">
                      Climate Projections (2020-2030)
                    </h4>

                    {/* Temperature Section */}
                    <div className="mb-6">
                      <h5 className="font-medium mb-3 text-blue-600">
                        Temperature Trends
                      </h5>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-blue-50 p-3 rounded-lg">
                          <h6 className="font-medium text-sm mb-2">
                            CMCC Model
                          </h6>
                          <div className="space-y-1 text-xs">
                            <p>
                              Max:{" "}
                              {
                                climateData.daily
                                  .temperature_2m_max_CMCC_CM2_VHR4?.[0]
                              }
                              °C -{" "}
                              {
                                climateData.daily
                                  .temperature_2m_max_CMCC_CM2_VHR4?.[
                                  climateData.daily
                                    .temperature_2m_max_CMCC_CM2_VHR4.length - 1
                                ]
                              }
                              °C
                            </p>
                            <p>
                              Min:{" "}
                              {
                                climateData.daily
                                  .temperature_2m_min_CMCC_CM2_VHR4?.[0]
                              }
                              °C -{" "}
                              {
                                climateData.daily
                                  .temperature_2m_min_CMCC_CM2_VHR4?.[
                                  climateData.daily
                                    .temperature_2m_min_CMCC_CM2_VHR4.length - 1
                                ]
                              }
                              °C
                            </p>
                          </div>
                        </div>
                        <div className="bg-green-50 p-3 rounded-lg">
                          <h6 className="font-medium text-sm mb-2">
                            FGOALS Model
                          </h6>
                          <div className="space-y-1 text-xs">
                            <p>
                              Max:{" "}
                              {
                                climateData.daily
                                  .temperature_2m_max_FGOALS_f3_H?.[0]
                              }
                              °C -{" "}
                              {
                                climateData.daily
                                  .temperature_2m_max_FGOALS_f3_H?.[
                                  climateData.daily
                                    .temperature_2m_max_FGOALS_f3_H.length - 1
                                ]
                              }
                              °C
                            </p>
                            <p>
                              Min:{" "}
                              {
                                climateData.daily
                                  .temperature_2m_min_FGOALS_f3_H?.[0]
                              }
                              °C -{" "}
                              {
                                climateData.daily
                                  .temperature_2m_min_FGOALS_f3_H?.[
                                  climateData.daily
                                    .temperature_2m_min_FGOALS_f3_H.length - 1
                                ]
                              }
                              °C
                            </p>
                          </div>
                        </div>
                        <div className="bg-orange-50 p-3 rounded-lg">
                          <h6 className="font-medium text-sm mb-2">
                            HiRAM Model
                          </h6>
                          <div className="space-y-1 text-xs">
                            <p>
                              Max:{" "}
                              {
                                climateData.daily
                                  .temperature_2m_max_HiRAM_SIT_HR?.[0]
                              }
                              °C -{" "}
                              {
                                climateData.daily
                                  .temperature_2m_max_HiRAM_SIT_HR?.[
                                  climateData.daily
                                    .temperature_2m_max_HiRAM_SIT_HR.length - 1
                                ]
                              }
                              °C
                            </p>
                            <p>
                              Min:{" "}
                              {
                                climateData.daily
                                  .temperature_2m_min_HiRAM_SIT_HR?.[0]
                              }
                              °C -{" "}
                              {
                                climateData.daily
                                  .temperature_2m_min_HiRAM_SIT_HR?.[
                                  climateData.daily
                                    .temperature_2m_min_HiRAM_SIT_HR.length - 1
                                ]
                              }
                              °C
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Precipitation Section */}
                    <div className="mb-6">
                      <h5 className="font-medium mb-3 text-indigo-600">
                        Precipitation Patterns
                      </h5>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-indigo-50 p-3 rounded-lg">
                          <h6 className="font-medium text-sm mb-2">
                            CMCC Model
                          </h6>
                          <div className="text-xs">
                            <p>
                              Range:{" "}
                              {Math.min(
                                ...(climateData.daily
                                  .precipitation_sum_CMCC_CM2_VHR4 || [])
                              )}
                              mm -{" "}
                              {Math.max(
                                ...(climateData.daily
                                  .precipitation_sum_CMCC_CM2_VHR4 || [])
                              )}
                              mm
                            </p>
                            <p>
                              Avg:{" "}
                              {(
                                (
                                  climateData.daily
                                    .precipitation_sum_CMCC_CM2_VHR4 || []
                                ).reduce((a, b) => a + b, 0) /
                                (climateData.daily
                                  .precipitation_sum_CMCC_CM2_VHR4?.length || 1)
                              ).toFixed(1)}
                              mm
                            </p>
                          </div>
                        </div>
                        <div className="bg-indigo-50 p-3 rounded-lg">
                          <h6 className="font-medium text-sm mb-2">
                            FGOALS Model
                          </h6>
                          <div className="text-xs">
                            <p>
                              Range:{" "}
                              {Math.min(
                                ...(climateData.daily
                                  .precipitation_sum_FGOALS_f3_H || [])
                              )}
                              mm -{" "}
                              {Math.max(
                                ...(climateData.daily
                                  .precipitation_sum_FGOALS_f3_H || [])
                              )}
                              mm
                            </p>
                            <p>
                              Avg:{" "}
                              {(
                                (
                                  climateData.daily
                                    .precipitation_sum_FGOALS_f3_H || []
                                ).reduce((a, b) => a + b, 0) /
                                (climateData.daily.precipitation_sum_FGOALS_f3_H
                                  ?.length || 1)
                              ).toFixed(1)}
                              mm
                            </p>
                          </div>
                        </div>
                        <div className="bg-indigo-50 p-3 rounded-lg">
                          <h6 className="font-medium text-sm mb-2">
                            HiRAM Model
                          </h6>
                          <div className="text-xs">
                            <p>
                              Range:{" "}
                              {Math.min(
                                ...(climateData.daily
                                  .precipitation_sum_HiRAM_SIT_HR || [])
                              )}
                              mm -{" "}
                              {Math.max(
                                ...(climateData.daily
                                  .precipitation_sum_HiRAM_SIT_HR || [])
                              )}
                              mm
                            </p>
                            <p>
                              Avg:{" "}
                              {(
                                (
                                  climateData.daily
                                    .precipitation_sum_HiRAM_SIT_HR || []
                                ).reduce((a, b) => a + b, 0) /
                                (climateData.daily
                                  .precipitation_sum_HiRAM_SIT_HR?.length || 1)
                              ).toFixed(1)}
                              mm
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Wind Speed Section */}
                    <div className="mb-6">
                      <h5 className="font-medium mb-3 text-purple-600">
                        Wind Speed Projections
                      </h5>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-purple-50 p-3 rounded-lg">
                          <h6 className="font-medium text-sm mb-2">
                            CMCC Model
                          </h6>
                          <div className="text-xs">
                            <p>
                              Range:{" "}
                              {Math.min(
                                ...(climateData.daily
                                  .wind_speed_10m_mean_CMCC_CM2_VHR4 || [])
                              )}{" "}
                              -{" "}
                              {Math.max(
                                ...(climateData.daily
                                  .wind_speed_10m_mean_CMCC_CM2_VHR4 || [])
                              )}{" "}
                              km/h
                            </p>
                            <p>
                              Avg:{" "}
                              {(
                                (
                                  climateData.daily
                                    .wind_speed_10m_mean_CMCC_CM2_VHR4 || []
                                ).reduce((a, b) => a + b, 0) /
                                (climateData.daily
                                  .wind_speed_10m_mean_CMCC_CM2_VHR4?.length ||
                                  1)
                              ).toFixed(1)}{" "}
                              km/h
                            </p>
                          </div>
                        </div>
                        <div className="bg-purple-50 p-3 rounded-lg">
                          <h6 className="font-medium text-sm mb-2">
                            FGOALS Model
                          </h6>
                          <div className="text-xs">
                            <p>
                              Range:{" "}
                              {Math.min(
                                ...(climateData.daily
                                  .wind_speed_10m_mean_FGOALS_f3_H || [])
                              )}{" "}
                              -{" "}
                              {Math.max(
                                ...(climateData.daily
                                  .wind_speed_10m_mean_FGOALS_f3_H || [])
                              )}{" "}
                              km/h
                            </p>
                            <p>
                              Avg:{" "}
                              {(
                                (
                                  climateData.daily
                                    .wind_speed_10m_mean_FGOALS_f3_H || []
                                ).reduce((a, b) => a + b, 0) /
                                (climateData.daily
                                  .wind_speed_10m_mean_FGOALS_f3_H?.length || 1)
                              ).toFixed(1)}{" "}
                              km/h
                            </p>
                          </div>
                        </div>
                        <div className="bg-purple-50 p-3 rounded-lg">
                          <h6 className="font-medium text-sm mb-2">
                            HiRAM Model
                          </h6>
                          <div className="text-xs">
                            <p>
                              Range:{" "}
                              {Math.min(
                                ...(climateData.daily
                                  .wind_speed_10m_mean_HiRAM_SIT_HR || [])
                              )}{" "}
                              -{" "}
                              {Math.max(
                                ...(climateData.daily
                                  .wind_speed_10m_mean_HiRAM_SIT_HR || [])
                              )}{" "}
                              km/h
                            </p>
                            <p>
                              Avg:{" "}
                              {(
                                (
                                  climateData.daily
                                    .wind_speed_10m_mean_HiRAM_SIT_HR || []
                                ).reduce((a, b) => a + b, 0) /
                                (climateData.daily
                                  .wind_speed_10m_mean_HiRAM_SIT_HR?.length ||
                                  1)
                              ).toFixed(1)}{" "}
                              km/h
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Humidity Section */}
                    <div className="mb-6">
                      <h5 className="font-medium mb-3 text-teal-600">
                        Relative Humidity
                      </h5>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-teal-50 p-3 rounded-lg">
                          <h6 className="font-medium text-sm mb-2">
                            CMCC Model
                          </h6>
                          <div className="text-xs">
                            <p>
                              Range:{" "}
                              {Math.min(
                                ...(climateData.daily
                                  .relative_humidity_2m_mean_CMCC_CM2_VHR4 ||
                                  [])
                              )}
                              % -{" "}
                              {Math.max(
                                ...(climateData.daily
                                  .relative_humidity_2m_mean_CMCC_CM2_VHR4 ||
                                  [])
                              )}
                              %
                            </p>
                            <p>
                              Avg:{" "}
                              {(
                                (
                                  climateData.daily
                                    .relative_humidity_2m_mean_CMCC_CM2_VHR4 ||
                                  []
                                ).reduce((a, b) => a + b, 0) /
                                (climateData.daily
                                  .relative_humidity_2m_mean_CMCC_CM2_VHR4
                                  ?.length || 1)
                              ).toFixed(1)}
                              %
                            </p>
                          </div>
                        </div>
                        <div className="bg-teal-50 p-3 rounded-lg">
                          <h6 className="font-medium text-sm mb-2">
                            FGOALS Model
                          </h6>
                          <div className="text-xs">
                            <p>
                              Range:{" "}
                              {Math.min(
                                ...(climateData.daily
                                  .relative_humidity_2m_mean_FGOALS_f3_H || [])
                              )}
                              % -{" "}
                              {Math.max(
                                ...(climateData.daily
                                  .relative_humidity_2m_mean_FGOALS_f3_H || [])
                              )}
                              %
                            </p>
                            <p>
                              Avg:{" "}
                              {(
                                (
                                  climateData.daily
                                    .relative_humidity_2m_mean_FGOALS_f3_H || []
                                ).reduce((a, b) => a + b, 0) /
                                (climateData.daily
                                  .relative_humidity_2m_mean_FGOALS_f3_H
                                  ?.length || 1)
                              ).toFixed(1)}
                              %
                            </p>
                          </div>
                        </div>
                        <div className="bg-teal-50 p-3 rounded-lg">
                          <h6 className="font-medium text-sm mb-2">
                            HiRAM Model
                          </h6>
                          <div className="text-xs">
                            <p>
                              Range:{" "}
                              {Math.min(
                                ...(climateData.daily
                                  .relative_humidity_2m_mean_HiRAM_SIT_HR || [])
                              )}
                              % -{" "}
                              {Math.max(
                                ...(climateData.daily
                                  .relative_humidity_2m_mean_HiRAM_SIT_HR || [])
                              )}
                              %
                            </p>
                            <p>
                              Avg:{" "}
                              {(
                                (
                                  climateData.daily
                                    .relative_humidity_2m_mean_HiRAM_SIT_HR ||
                                  []
                                ).reduce((a, b) => a + b, 0) /
                                (climateData.daily
                                  .relative_humidity_2m_mean_HiRAM_SIT_HR
                                  ?.length || 1)
                              ).toFixed(1)}
                              %
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Data Summary */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h5 className="font-medium mb-2">Dataset Summary</h5>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                        <div>
                          <p className="font-medium">Time Period</p>
                          <p>
                            {climateData.daily.time?.[0]} to{" "}
                            {
                              climateData.daily.time?.[
                                climateData.daily.time.length - 1
                              ]
                            }
                          </p>
                        </div>
                        <div>
                          <p className="font-medium">Data Points</p>
                          <p>{climateData.daily.time?.length || 0} days</p>
                        </div>
                        <div>
                          <p className="font-medium">Models</p>
                          <p>CMCC, FGOALS, HiRAM</p>
                        </div>
                        <div>
                          <p className="font-medium">Parameters</p>
                          <p>5 per model</p>
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>
              ) : (
                <Card className="p-6">
                  <div className="text-center text-muted-foreground">
                    Enter a city name to get climate data
                  </div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="satellite" className="space-y-4">
              {loadingStatus.satellite === "loading" ? (
                <Card className="p-6">
                  <div className="text-center text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                    Loading satellite data...
                  </div>
                </Card>
              ) : loadingStatus.satellite === "error" ? (
                <Card className="p-6">
                  <div className="text-center text-red-600">
                    Failed to load satellite data
                  </div>
                </Card>
              ) : satelliteData ? (
                <Card className="p-4 sm:p-6">
                  <h4 className="font-semibold mb-4">
                    Satellite Solar Radiation
                  </h4>
                  {satelliteData.hourly?.time
                    ?.slice(0, 12)
                    .map((time, index) => (
                      <div key={time} className="mb-3">
                        <p className="text-sm font-medium">
                          {new Date(time).toLocaleString()}
                        </p>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <p>Shortwave Radiation:</p>
                            <p className="font-semibold">
                              {
                                satelliteData.hourly.shortwave_radiation?.[
                                  index
                                ]
                              }{" "}
                              {satelliteData.hourly_units?.shortwave_radiation}
                            </p>
                          </div>
                          <div>
                            <p>Direct Radiation:</p>
                            <p className="font-semibold">
                              {satelliteData.hourly.direct_radiation?.[index]}{" "}
                              {satelliteData.hourly_units?.direct_radiation}
                            </p>
                          </div>
                          <div>
                            <p>Diffuse Radiation:</p>
                            <p className="font-semibold">
                              {satelliteData.hourly.diffuse_radiation?.[index]}{" "}
                              {satelliteData.hourly_units?.diffuse_radiation}
                            </p>
                          </div>
                          <div>
                            <p>Terrestrial Radiation:</p>
                            <p className="font-semibold">
                              {
                                satelliteData.hourly.terrestrial_radiation?.[
                                  index
                                ]
                              }{" "}
                              {
                                satelliteData.hourly_units
                                  ?.terrestrial_radiation
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                </Card>
              ) : (
                <Card className="p-6">
                  <div className="text-center text-muted-foreground">
                    Enter a city name to get satellite data
                  </div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="emergency" className="space-y-4">
              {loadingStatus.emergency === "loading" ? (
                <Card className="p-6">
                  <div className="text-center text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                    Loading emergency resources...
                  </div>
                </Card>
              ) : loadingStatus.emergency === "error" ? (
                <Card className="p-6">
                  <div className="text-center text-red-600">
                    Failed to load emergency resources
                  </div>
                </Card>
              ) : emergencyData ? (
                <Card className="p-4 sm:p-6">
                  <h4 className="font-semibold mb-4">Emergency Resources</h4>
                  {emergencyData.length > 0 ? (
                    <div className="space-y-3">
                      {emergencyData.slice(0, 10).map((resource, index) => (
                        <div key={index} className="border rounded-lg p-3">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h5 className="font-medium text-sm">
                                {resource.name}
                              </h5>
                              <p className="text-xs text-gray-600 capitalize">
                                {resource.type}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {resource.address}
                              </p>
                              {resource.phone !== "Phone not available" && (
                                <p className="text-xs text-blue-600 mt-1">
                                  {resource.phone}
                                </p>
                              )}
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {Math.round(
                                Math.sqrt(
                                  Math.pow(
                                    (resource.latitude ?? 0) -
                                      (coordinates?.lat || 0),
                                    2
                                  ) +
                                    Math.pow(
                                      (resource.longitude ?? 0) -
                                        (coordinates?.lon || 0),
                                      2
                                    )
                                ) * 111
                              )}
                              km
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-gray-500">
                      No emergency resources found in this area.
                    </p>
                  )}
                </Card>
              ) : (
                <Card className="p-6">
                  <div className="text-center text-muted-foreground">
                    Enter a city name to get emergency resources
                  </div>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
