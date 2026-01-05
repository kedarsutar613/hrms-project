import { useState, useCallback, useRef } from 'react';

export const useAddressAutocomplete = (provider = 'nominatim') => {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const debounceTimerRef = useRef(null);

  // Provider configurations
  const providers = {
    nominatim: {
      search: async (query) => {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
            query
          )}&format=json&addressdetails=1&limit=7&countrycodes=in`
        );
        if (!response.ok) throw new Error('Failed to fetch addresses');
        return response.json();
      },
      parse: (result) => ({
        id: result.place_id,
        displayText: result.display_name,
        mainText: result.name || result.address?.city || '',
        secondaryText: [
          result.address?.suburb,
          result.address?.city,
          result.address?.state,
        ]
          .filter(Boolean)
          .join(', '),
        details: {
          building:
            result.address?.house_number || result.address?.amenity || '',
          area: result.address?.suburb || result.address?.neighbourhood || '',
          city: result.address?.city || result.address?.town || '',
          district: result.address?.county || '',
          state: result.address?.state || '',
          pincode: result.address?.postcode || '',
          country: result.address?.country || 'India',
          latitude: parseFloat(result.lat),
          longitude: parseFloat(result.lon),
          formattedAddress: result.display_name,
        },
      }),
    },

    geoapify: {
      search: async (query) => {
        const apiKey = process.env.REACT_APP_GEOAPIFY_KEY;
        if (!apiKey) throw new Error('Geoapify API key not configured');

        const response = await fetch(
          `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(
            query
          )}&apiKey=${apiKey}&limit=7&filter=countrycode:in`
        );
        if (!response.ok) throw new Error('Failed to fetch addresses');
        return response.json();
      },
      parse: (result) => ({
        id: result.place_id,
        displayText: result.formatted,
        mainText: result.name || '',
        secondaryText: result.address_line2 || '',
        details: {
          building: result.building || '',
          area: result.address_line2?.split(',')[0] || '',
          city: result.city || '',
          district: result.county || '',
          state: result.state || '',
          pincode: result.postcode || '',
          country: result.country || 'India',
          latitude: result.lat,
          longitude: result.lon,
          formattedAddress: result.formatted,
        },
      }),
    },
  };

  const fetchSuggestions = useCallback(
    async (query) => {
      if (!query || query.trim().length < 3) {
        setSuggestions([]);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const providerConfig = providers[provider];
        if (!providerConfig) {
          throw new Error(`Provider ${provider} not supported`);
        }

        const results = await providerConfig.search(query);
        const parsed = results.map(providerConfig.parse);
        setSuggestions(parsed);
      } catch (err) {
        setError(err.message);
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    },
    [provider]
  );

  // Debounced search
  const fetchSuggestionsDebounced = useCallback(
    (query) => {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => {
        fetchSuggestions(query);
      }, 400); // Longer delay for free APIs
    },
    [fetchSuggestions]
  );

  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
  }, []);

  return {
    suggestions,
    loading,
    error,
    fetchSuggestionsDebounced,
    clearSuggestions,
  };
};
