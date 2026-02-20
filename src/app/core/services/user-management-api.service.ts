import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CreateUserRequest {
  username: string;
  password: string;
  emailId: string;
  phone: string;
  type: string;
  roles: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserManagementApiService {
  private readonly baseUrl = 'http://44.231.6.59:8080/GLR/AccessManagementNew';

  constructor(private http: HttpClient) {}

  createUser(payload: {
    username: string;
    password: string;
    emailId: string;
    phone: string;
    type: string;
    roles: string;
    startDate: string;
    endDate: string;
  }): Observable<string> {
    const params = new HttpParams()
      .set('reportType', 'createUser')
      .set('username', payload.username ?? '')
      .set('password', payload.password ?? '')
      .set('emailId', payload.emailId ?? '')
      .set('phone', payload.phone ?? '')
      .set('type', payload.type ?? '')
      .set('roles', payload.roles ?? '')
      .set('startDate', payload.startDate ?? '')
      .set('endDate', payload.endDate ?? '');

    return this.http.get(this.baseUrl, { params, responseType: 'text' });
  }

  // dropdown list
getAllUsers(userName: string = '', roles: string = ''): Observable<string> {
    return this.http.get(this.baseUrl, {
      params: {
        reportType: 'getallusers',
        roles: roles ?? '',

        // ✅ send both param names (backend may expect one)
        userName: userName ?? '',
        username: userName ?? '',
      },
      responseType: 'text',
    });
  }
//   getAllUsers(userName: string = '', roles: string = ''): Observable<any> {
//     const params = new HttpParams()
//       .set('reportType', 'getallusers')
//       .set('userName', userName ?? '')
//       .set('roles', roles ?? '');

//     return this.http.get(this.baseUrl, { params });
//   }

editUser(payload: {
    userId: string;
    username: string;
    password: string;
    emailId: string;
    phone: string;
    startDate: string; // "YYYY-MM-DD HH:mm"
    endDate: string;   // "YYYY-MM-DD HH:mm"
  }): Observable<string> {
    const params = new HttpParams()
      .set('reportType', 'editUser') // ⚠️ change if needed
      .set('userId', payload.userId ?? '')
      .set('username', payload.username ?? '')
      .set('password', payload.password ?? '')
      .set('emailId', payload.emailId ?? '')
      .set('phone', payload.phone ?? '')
      .set('startDate', payload.startDate ?? '')
      .set('endDate', payload.endDate ?? '');

    return this.http.get(this.baseUrl, { params, responseType: 'text' });
  }
  // edit and update 
    updateUser(payload: {
    userId: string;
    username: string;
    password: string;
    emailId: string;
    phone: string;
    type?: string;   // can be empty
    roles: string;
  }): Observable<string> {
    const params = new HttpParams()
      .set('reportType', 'updateUser')
      .set('userId', payload.userId ?? '')
      .set('username', payload.username ?? '')
      .set('password', payload.password ?? '')
      .set('emailId', payload.emailId ?? '')
      .set('phone', payload.phone ?? '')
      .set('type', payload.type ?? '')        // ✅ type can be ''
      .set('roles', payload.roles ?? '');

    return this.http.get(this.baseUrl, { params, responseType: 'text' });
  }
  // delete 
  deleteUser(userId: string): Observable<string> {
    const params = new HttpParams()
      .set('reportType', 'deleteuser')
      .set('userId', userId ?? '');

    return this.http.get(this.baseUrl, { params, responseType: 'text' });
  }
}
