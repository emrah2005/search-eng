import axios from 'axios';

const CLIENT_ID = import.meta.env.VITE_AMADEUS_CLIENT_ID;
const CLIENT_SECRET = import.meta.env.VITE_AMADEUS_CLIENT_SECRET;
// Use local proxy to avoid CORS issues
const BASE_URL = '/api';

let accessToken = null;
let tokenExpiry = null;

const amadeus = axios.create({
  baseURL: BASE_URL,
});

export const getAccessToken = async () => {
  const now = new Date();
  if (accessToken && tokenExpiry && now < tokenExpiry) {
    return accessToken;
  }

  try {
    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', CLIENT_ID);
    params.append('client_secret', CLIENT_SECRET);

    const response = await axios.post(`${BASE_URL}/v1/security/oauth2/token`, params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    accessToken = response.data.access_token;
    // Set expiry 10 seconds before actual expiry to be safe
    tokenExpiry = new Date(now.getTime() + (response.data.expires_in - 10) * 1000);
    return accessToken;
  } catch (error) {
    console.error('Error fetching access token:', error);
    throw error;
  }
};

export const searchLocations = async (keyword) => {
  if (!keyword || keyword.length < 2) return [];
  
  try {
    const token = await getAccessToken();
    const response = await amadeus.get('/v1/reference-data/locations', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        subType: 'CITY,AIRPORT',
        keyword,
        'page[limit]': 10,
        view: 'LIGHT'
      }
    });
    return response.data.data;
  } catch (error) {
    console.error('Error searching locations:', error);
    return [];
  }
};

export const searchFlights = async ({ origin, destination, departureDate, returnDate, passengers }) => {
  try {
    const token = await getAccessToken();
    
    const params = {
      originLocationCode: origin,
      destinationLocationCode: destination,
      departureDate: departureDate,
      adults: passengers,
      max: 20, // Limit results
      currencyCode: 'USD'
    };

    if (returnDate) {
      params.returnDate = returnDate;
    }

    const response = await amadeus.get('/v2/shopping/flight-offers', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params,
    });

    return response.data.data;
  } catch (error) {
    console.error('Error searching flights:', error);
    throw error;
  }
};
