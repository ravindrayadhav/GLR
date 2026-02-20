import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export type RouteRule = {
  id: string;
  pattern: string;
  destination: string;
  priority: number;
  protocol: string;
  active: boolean;
  updatedAt?: string;
};

@Injectable({ providedIn: 'root' })
export class RoutingApiService {
  // ✅ Third-party POC API
  private readonly baseUrl = 'https://jsonplaceholder.typicode.com';

  constructor(private http: HttpClient) {}

  // GET "live" data (we will poll this in realtime service)
  getRules(): Observable<RouteRule[]> {
    // Using /posts as sample data
    return this.http.get<any[]>(`${this.baseUrl}/posts`).pipe(
      map(posts =>
        posts.slice(0, 50).map(p => ({
          id: String(p.id),
          pattern: `GT-${p.userId}-${p.id}*`,
          destination: `HLR-${(p.userId % 3) + 1} (POC)`,
          priority: 100 - (p.id % 20),
          protocol: p.id % 2 === 0 ? 'MAP' : 'MAP/SIGTRAN',
          active: p.id % 3 !== 0,
          updatedAt: new Date().toISOString(),
        }))
      )
    );
  }

  // For POC: we can still call the 3rd party endpoints, but they won't really persist.
  addRule(payload: Omit<RouteRule, 'id'>): Observable<RouteRule> {
    return this.http.post<any>(`${this.baseUrl}/posts`, payload).pipe(
      map(res => ({ ...payload, id: String(res?.id ?? Date.now()) }))
    );
  }

  updateRule(id: string, payload: Partial<RouteRule>): Observable<RouteRule> {
    return this.http.put<any>(`${this.baseUrl}/posts/${id}`, payload).pipe(
      map(() => ({
        id,
        pattern: payload.pattern ?? '',
        destination: payload.destination ?? '',
        priority: payload.priority ?? 0,
        protocol: payload.protocol ?? '',
        active: payload.active ?? false,
        updatedAt: new Date().toISOString(),
      }))
    );
  }

  deleteRule(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/posts/${id}`);
  }
  
}
