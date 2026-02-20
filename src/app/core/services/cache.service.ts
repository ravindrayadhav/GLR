import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CacheService {
  constructor(private http: HttpClient) {}

  clearCache(): Observable<boolean> {
    // REAL 3rd-party API with real delay
    return this.http
      .post('https://httpbin.org/delay/2', {})
      .pipe(map(() => true));
  }
}
