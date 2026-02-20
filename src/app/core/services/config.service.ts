import { Injectable } from '@angular/core';
import { HttpBackend, HttpClient, HttpHeaders } from '@angular/common/http';

const contentHeader = new HttpHeaders({
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Cache-Control': 'no-cache, no-store, must-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
});

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  apiBaseUrl!: string;
  private httpClient: HttpClient;

  constructor(private readonly httpHandler: HttpBackend) {
              this.httpClient = new HttpClient(httpHandler); 
  }

  async loadConfig() {
    const data = await this.httpClient
      .get<any>('./assets/data/config.json', { headers: contentHeader })
        .toPromise();
    this.apiBaseUrl = data.apiBaseUrl;

    console.log('this.apiBaseUrl ', this.apiBaseUrl);
  }
}