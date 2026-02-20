export const ENDPOINTS = {
  URL_APP_LOGIN: 'AccessManagementNew?reportType=login',
  GET_VPMN_COUNTRY: 'CountryNetworkDetailServlet?reportType=getCountryDetail',
} as const;
// Type-safe key
export type EndpointKey = keyof typeof ENDPOINTS;
