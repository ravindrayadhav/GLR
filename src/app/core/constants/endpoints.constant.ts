export const ENDPOINTS = {
  URL_APP_LOGIN: 'AccessManagementNew?reportType=login',
  GET_VPMN_COUNTRY: 'CountryNetworkDetailServlet?reportType=getCountryDetail',
  URL_GETALL_ROLENAMES_WITH_REPORTS:'AccessManagementNew?reportType=getAllRoleNamesWithReports',
 
} as const;
// Type-safe key
export type EndpointKey = keyof typeof ENDPOINTS;
