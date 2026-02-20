import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';

export interface ApiReportItem {
  reportId: string;
  reportName: string;
  roleId: string;
}
export type ApiResponse = Record<string, ApiReportItem[]>;

export interface GroupedRoleRow {
  roleName: string;
  roleId: string;
  reports: ApiReportItem[];      // full list for UI + edit popup
  reportNames: string[];         // simple list for display
}

export interface UpdateRoleResponse {
  status: boolean | string;
  msg?: string;
}
export interface DropdownItem {
  id: string;
  item_text: string;
}
export interface CreateRoleResponse {
  status: boolean | string;
  msg?: string;
}
export interface DeleteRoleResponse {
  status: boolean | string;
  msg?: string;
}

@Injectable({ providedIn: 'root' })
export class RolesReportsService {
  private readonly baseUrl = 'http://44.231.6.59:8080/GLR/AccessManagementNew';

  constructor(private http: HttpClient) {}

  getAll(roleName = '', reportName = ''): Observable<ApiResponse> {
    const params = new HttpParams()
      .set('reportType', 'getAllRoleNamesWithReports')
      .set('roleName', roleName ?? '')
      .set('reportName', reportName ?? '');

    return this.http.get<ApiResponse>(this.baseUrl, { params });
  }

  /** ✅ Grouped rows like your screenshot (1 row per role) */
  getGroupedTableRows(roleName = '', reportName = ''): Observable<GroupedRoleRow[]> {
    return this.getAll(roleName, reportName).pipe(
      map((res) => {
        const data = res || {};
        const out: GroupedRoleRow[] = [];

        for (const rawKey of Object.keys(data)) {
          const role = this.extractRoleName(rawKey);
          const reports = (data[rawKey] || []).filter(r => !!r?.reportName);

          // filter by roleName
          if (roleName && role !== roleName) continue;

          // filter by reportName
          const filteredReports = reportName
            ? reports.filter(r => r.reportName === reportName)
            : reports;

          if (filteredReports.length === 0) continue;

          out.push({
            roleName: role,
            roleId: String(filteredReports[0].roleId ?? ''),
            reports: filteredReports,
            reportNames: filteredReports.map(r => r.reportName),
          });
        }

        return out;
      })
    );
  }

  /** ✅ Roles dropdown (unique) */
  getRolesDropdown(): Observable<{ id: string; item_text: string }[]> {
    return this.getAll('', '').pipe(
      map((res) => {
        const roles = Object.keys(res || {})
          .map((k) => this.extractRoleName(k))
          .filter(Boolean)
          .map((role) => ({ id: role, item_text: role }));

        return Array.from(new Map(roles.map((x) => [x.id, x])).values());
      })
    );
  }

  /** ✅ Reports dropdown by role */
  getReportsDropdownByRole(roleName: string): Observable<{ id: string; item_text: string }[]> {
    return this.getAll(roleName || '', '').pipe(
      map((res) => {
        const data = res || {};
        const key = Object.keys(data).find((k) => this.extractRoleName(k) === roleName);
        const rows = key ? data[key] : [];

        const reports = rows.map((r) => ({
          id: String(r.reportId ?? r.reportName),
          item_text: String(r.reportName ?? ''),
        }));

        return Array.from(new Map(reports.map((x) => [x.id, x])).values());
      })
    );
  }

  private extractRoleName(rawKey: string): string {
    const cleaned = rawKey.replace(/\\"/g, '"');
    const m = cleaned.match(/roleName":"([^"]+)"/);
    return m?.[1]?.trim() || '';
  }

  updateRole(roleId: string, roleName: string, reportIdsCsv: string): Observable<UpdateRoleResponse> {
    const params = new HttpParams()
      .set('reportType', 'updateRole')
      .set('roleid', roleId ?? '')
      .set('roleName', roleName ?? '')
      .set('reportId', reportIdsCsv ?? '');

    return this.http.get<UpdateRoleResponse>(this.baseUrl, { params });
  }
  //add 

  /** ✅ Role Types dropdown (getAllRoleType) */
  getRoleTypes(): Observable<DropdownItem[]> {
    const params = new HttpParams().set('reportType', 'getAllRoleType');

    return this.http.get<any>(this.baseUrl, { params }).pipe(
      map((res) => {
        // API may return array like: [{role_type:"sales"}, ...] OR ["sales","admin"]
        const arr: any[] = Array.isArray(res) ? res : [];

        const out: DropdownItem[] = arr
          .map((x) => {
            const val = typeof x === 'string' ? x : (x?.role_type ?? x?.roleType ?? '');
            const roleType = String(val).trim();
            return roleType ? { id: roleType, item_text: roleType } : null;
          })
          .filter(Boolean) as DropdownItem[];

        // unique
        return Array.from(new Map(out.map((x) => [x.id, x])).values());
      })
    );
  }
/** ✅ Reports dropdown based on selected roleType */
  getReportsByRoleType(roleType: string): Observable<DropdownItem[]> {
    const params = new HttpParams()
      .set('reportType', 'getReportsBasedOnRoleType')
      .set('roleType', roleType ?? '');

    return this.http.get<any[]>(this.baseUrl, { params }).pipe(
      map((res) => {
        const arr: any[] = Array.isArray(res) ? res : [];

        const out: DropdownItem[] = arr
          .map((r) => {
            const reportId = String(r?.reportId ?? '').trim();
            const reportName = String(r?.reportName ?? '').trim();
            if (!reportId || !reportName) return null;
            return { id: reportId, item_text: reportName };
          })
          .filter(Boolean) as DropdownItem[];

        // unique by reportId
        return Array.from(new Map(out.map((x) => [x.id, x])).values());
      })
    );
  }
createRole(roleName: string, reportIdsCsv: string): Observable<CreateRoleResponse> {
    const params = new HttpParams()
      .set('reportType', 'createRole')
      .set('roleName', roleName ?? '')
      .set('reportId', reportIdsCsv ?? '');

    return this.http.get<CreateRoleResponse>(this.baseUrl, { params });
  }

  ///delete 
   deleteRole(roleId: string, reportId: string, userName: string): Observable<DeleteRoleResponse> {
    const params = new HttpParams()
      .set('reportType', 'deleteRole')
      .set('roleid', roleId ?? '')
      .set('reportId', reportId ?? '')
      .set('userName', userName ?? '');

    return this.http.get<DeleteRoleResponse>(this.baseUrl, { params });
  }

}
