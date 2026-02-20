import { Injectable } from '@angular/core';
import { EndpointsService } from './endpoints.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BackendapiService {

  constructor(
    private endPointsService: EndpointsService,
    private httpClient: HttpClient
  ) {}

  

  callToApi(url: any): Observable<any> {
    return this.httpClient.get<any>(url);
  }

  callToApiWithResponseTypeAsText(url: any): Observable<any> {
    return this.httpClient.get(url, {
      responseType: 'text',
    });
  }

  callToApiWithHeader(url: any): Observable<any> {
    const skipHeaders = new HttpHeaders({ 'X-Skip-Interceptor': '' });
    return this.httpClient.get<any>(url, { headers: skipHeaders });
  }
   postApiForEamil(url: string, payload: any) {
  // Don't set Content-Type for FormData
  const headers = new HttpHeaders({
    'Accept': 'application/json' // Optional: keep if your server returns JSON
  });

  return this.httpClient.post<any>(url, payload, { headers })
    .toPromise()
    .then(data => {
      return data;
    })
    .catch(error => {
      console.error('Error in API request:', error);
      return null;
    });
}

  postApi(url: any, request: any) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' }); // Set the content type to JSON
    return this.httpClient
      .post<any>(url, request)
      .toPromise()
      .then(
        (data) => {
          return data;
        },
        (error) => {
          console.log('API error : ' + JSON.stringify(error));
          return null;
        }
      );
  }
  postApiformulti(url: any, request: any, headers?: HttpHeaders) {
    const defaultHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });
    const httpHeaders = headers || defaultHeaders;
  
    return this.httpClient
      .post<any>(url, request, { headers: httpHeaders })
      .toPromise()
      .then(
        (data) => {
          return data;
        },
        (error) => {
          console.log('API error : ' + JSON.stringify(error));
          return null;
        }
      );
  }

  postApiForSOT(url: string, request: any) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' }); // Set the content type to JSON
    return this.httpClient
      .post<any>(url, request, { headers })
      .toPromise()
      .then(
        (data) => {
          return data;
        },
        (error) => {
          console.log('API error : ' + JSON.stringify(error));
          return error.error;
        }
      );
  }

  fileUploadPost(url: string, request: any) {
    const headers = new HttpHeaders(); // For file uploads, let Angular handle the content type
    return this.httpClient
      .post<any>(url, request, { headers })
      .toPromise()
      .then(
        (data) => {
          return data;
        },
        (error) => {
          console.log('API error : ' + JSON.stringify(error));
          return null;
        }
      );
  }
}