const DEV_API_BASE_URL = 'http://localhost:5001/api/v1';
const PROD_API_BASE_URL = 'https://pocket-money-6hi2.onrender.com/api/v1';

export const ENV = {
  API_BASE_URL:
    process.env.API_BASE_URL ||
    (typeof __DEV__ !== 'undefined' && __DEV__ ? DEV_API_BASE_URL : PROD_API_BASE_URL),
  APP_NAME: 'Pocket Money Super Admin',
};
