// =====================================================
// 3) user.component.ts  (ADD -> TABLE refresh shows created user)
// =====================================================
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import * as XLSX from 'xlsx';
import { IDropdownSettings, NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { NgxSpinnerModule,NgxSpinnerService } from 'ngx-spinner';
import { AddUserComponent } from '../add-user/add-user.component';
import { DeleteUserComponent } from '../delete-user/delete-user.component';
import { EditUserComponent } from '../edit-user/edit-user.component';
import { UserManagementApiService } from '../../../../core/services/user-management-api.service';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [NgMultiSelectDropDownModule, CommonModule, FormsModule, ReactiveFormsModule,NgxSpinnerModule],
  templateUrl: './user.component.html',
  styleUrl: './user.component.scss',
})
export class UserComponent implements OnInit {
  userForm!: FormGroup;

  userData: any[] = [];
  tableData: any[] = [];
  pagedData: any[] = [];

  dropdownColumns = [
    { name: 'userName', displayName: 'User Name', visible: true },
    { name: 'emailId', displayName: 'Email ID', visible: true },
    { name: 'phone', displayName: 'Phone', visible: true },
    { name: 'delete', displayName: 'Delete', visible: true },
    { name: 'edit', displayName: 'Edit', visible: true },
  ];
  visibleColumns = this.dropdownColumns.filter((col) => col.visible);

  itemsPerPage = 5;
  currentPage = 1;

  multiselectListSettings5: IDropdownSettings = {};
  unique1: any[] = [];

  sortColumn = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  fileName: string = '';
  isLoading = false;

  constructor(
    private formBuilder: FormBuilder,
    private dialog: MatDialog,
    private userApi: UserManagementApiService,
    private cdr: ChangeDetectorRef,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.spinner.show();
    const now = new Date();
    const formattedDate = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
      now.getDate()
    ).padStart(2, '0')}`;
    this.fileName = `User_Data-${formattedDate}`;
    this.multiselectListSettings5 = {
      idField: 'val',
      textField: 'name',
      allowSearchFilter: true,
      singleSelection: true,
      closeDropDownOnSelection: true,
      enableCheckAll: false,
    };
    this.userForm = this.formBuilder.group({
      name: [[]],
    });
    this.loadDropdownUsers();
    this.loadUsersForTable('');
     setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }

  // ✅ Dropdown ALWAYS all users
  private loadDropdownUsers(): void {
    this.userApi.getAllUsers('', '').subscribe({
      next: (resText: string) => {
        const list = this.parseUsersResponse(resText);
        const users = this.normalizeUsers(list);

        this.unique1 = users
          .filter((u) => !!u.userName)
          .map((u) => ({ name: u.userName, val: u.userName }));

        this.cdr.detectChanges();
      },
      error: (err) => console.error('Dropdown API error:', err),
    });
  }

  // ✅ Table changes based on userName
  private loadUsersForTable(userName: string): void {
    this.isLoading = true;

    this.userApi.getAllUsers(userName, '').subscribe({
      next: (resText: string) => {
        const list = this.parseUsersResponse(resText);
        const users = this.normalizeUsers(list);

        this.userData = users;
        this.tableData = [...users];

        this.currentPage = 1;
        this.updatePagedData();

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Table API error:', err);
        this.isLoading = false;
        this.userData = [];
        this.tableData = [];
        this.pagedData = [];
        this.cdr.detectChanges();
      },
    });
  }

  // ✅ Retry reload until created user appears (backend delay safe)
  private reloadTableAfterCreate(createdUserName: string) {
    let tries = 0;

    const tryLoad = () => {
      tries++;

      this.userApi.getAllUsers('', '').subscribe({
        next: (resText: string) => {
          const list = this.parseUsersResponse(resText);
          const users = this.normalizeUsers(list);

          // update table
          this.userData = users;
          this.tableData = [...users];
          this.currentPage = 1;
          this.updatePagedData();
          this.cdr.detectChanges();

          const found = users.some(
            (u) => (u.userName || '').toLowerCase() === (createdUserName || '').toLowerCase()
          );

          // if not found, retry
          if (!found && tries < 3) {
            setTimeout(() => tryLoad(), 1000);
          }
        },
        error: () => {
          if (tries < 3) setTimeout(() => tryLoad(), 1000);
        },
      });
    };

    tryLoad();
  }

  // ✅ Extract selected username from dropdown
  private getSelectedUserName(): string {
    const selected = this.userForm.get('name')?.value;
    if (Array.isArray(selected) && selected.length > 0) {
      return (selected[0]?.val ?? selected[0]?.name ?? '').toString().trim();
    }
    return '';
  }

  onSearch(): void {
    const userName = this.getSelectedUserName();
    this.loadUsersForTable(userName);
  }

  onReset(): void {
    this.userForm.reset({ name: [] });
    this.loadUsersForTable('');
  }

  // ✅ ADD -> close result -> refresh dropdown+table
  OnADD() {
    const dialogRef = this.dialog.open(AddUserComponent, {
      width: '100%',
      maxWidth: '95vw',
      disableClose: true,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      console.log('Add dialog result =>', result);

      if (result?.created === true) {
        this.loadDropdownUsers();
        this.reloadTableAfterCreate(result.userName); // ✅ table refresh guaranteed
      }
    });
  }
 onDel(row: any) {
    const ref = this.dialog.open(DeleteUserComponent, {
      width: '100%',
      maxWidth: '95vw',
      height: 'auto',
      disableClose: true,
      autoFocus: false,
      data: row,
    });

    ref.afterClosed().subscribe(result => {
      if (result) {
        this.loadDropdownUsers();
        this.loadUsersForTable('');
      }
    });
  }


// ✅ REQUIRED in parent where you open dialog (UserComponent)
EditUser(row: any) {
  const dialogRef = this.dialog.open(EditUserComponent, {
    width: '100%',
    maxWidth: '95vw',
    disableClose: true,
    autoFocus: false,
    data: { row: row._raw }, // raw has password + dates
  });

  dialogRef.afterClosed().subscribe((updated: boolean) => {
    if (updated === true) {
      // ✅ refresh dropdown + table
      this.loadDropdownUsers();
      this.loadUsersForTable('');
    }
  });
}
  // ---------------- Parsing helpers ----------------
  private parseUsersResponse(resText: string): any[] {
    if (!resText) return [];
    try {
      const parsed = JSON.parse(resText);
      return this.pickArray(parsed);
    } catch {}

    const b1 = resText.indexOf('[');
    const b2 = resText.indexOf('{');
    const start = b1 !== -1 && b2 !== -1 ? Math.min(b1, b2) : b1 !== -1 ? b1 : b2;
    if (start === -1) return [];

    try {
      const parsed = JSON.parse(resText.substring(start).trim());
      return this.pickArray(parsed);
    } catch {
      return [];
    }
  }

  private pickArray(parsed: any): any[] {
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed?.data)) return parsed.data;
    if (Array.isArray(parsed?.users)) return parsed.users;
    if (Array.isArray(parsed?.result)) return parsed.result;
    return [];
  }

  private normalizeUsers(list: any[]): any[] {
    return list.map((u: any) => ({
      userId: u.userId ?? '',
      userName: u.userName ?? u.username ?? u.name ?? '',
      emailId: u.emailId ?? u.email ?? '',
      phone: u.phone ?? u.phoneNumber ?? '',
      _raw: u,
    }));
  }

  // ---------------- Table util ----------------
  updateVisibleColumns(name: string) {
    const col = this.dropdownColumns.find((c) => c.name === name);
    if (col) {
      col.visible = !col.visible;
      this.visibleColumns = this.dropdownColumns.filter((c) => c.visible);
    }
  }

  get totalPages(): number {
    return Math.ceil(this.tableData.length / this.itemsPerPage);
  }

  updatePagedData() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    this.pagedData = this.tableData.slice(start, end);
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagedData();
  }

  getVisiblePages(): number[] {
    const maxVisible = 5;
    const total = this.totalPages;
    const pages: number[] = [];

    let start = Math.max(this.currentPage - 2, 1);
    let end = Math.min(start + maxVisible - 1, total);
    if (end - start < maxVisible - 1) start = Math.max(end - maxVisible + 1, 1);

    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }

  sortData(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.tableData.sort((a, b) =>
      this.sortDirection === 'asc'
        ? (a[column] > b[column] ? 1 : -1)
        : (a[column] < b[column] ? 1 : -1)
    );

    this.updatePagedData();
  }

  onDownload() {
    const worksheet = XLSX.utils.json_to_sheet(this.tableData.map(({ _raw, ...rest }) => rest));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Users');
    XLSX.writeFile(workbook, `${this.fileName}.xlsx`);
  }

  // (Edit/Delete can remain as you already have)
}
