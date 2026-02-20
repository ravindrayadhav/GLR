import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { IDropdownSettings, NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';

import { AddRoleComponent } from '../add-role/add-role.component';
import { EditRoleComponent } from '../edit-role/edit-role.component';
import { DeleteRoleComponent } from '../delete-role/delete-role.component';

import { RolesReportsService, GroupedRoleRow } from '../../../../core/services/roles-reports.service';
import { NgxSpinnerModule,NgxSpinnerService } from 'ngx-spinner';

type DropdownItem = { id: string; item_text: string };

@Component({
  selector: 'app-role',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgMultiSelectDropDownModule,NgxSpinnerModule],
  templateUrl: './role.component.html',
  styleUrl: './role.component.scss',
})
export class RoleComponent implements OnInit, OnDestroy {
  private sub = new Subscription();

  filterForm!: FormGroup;

  roleList: DropdownItem[] = [];
  reportList: DropdownItem[] = [];

  tableData: GroupedRoleRow[] = [];
  pagedData: GroupedRoleRow[] = [];

  itemsPerPage = 5;
  currentPage = 1;

  isLoading = false;

  dropdownSettingsRole: IDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'item_text',
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
  };

  dropdownSettingsReport: IDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'item_text',
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
  };

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private rr: RolesReportsService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.spinner.show();
    this.filterForm = this.fb.group({
      role: [[]],
      reportName: [[]],
    });

    // roles dropdown
    this.sub.add(
      this.rr.getRolesDropdown().subscribe((roles) => (this.roleList = roles))
    );

    // default load table
    this.loadTable('', '');

    // when role changes -> load reports dropdown
    this.sub.add(
      this.filterForm.get('role')!.valueChanges.subscribe((roleArr: DropdownItem[]) => {
        const roleName = roleArr?.[0]?.item_text || '';

        this.reportList = [];
        this.filterForm.patchValue({ reportName: [] }, { emitEvent: false });

        if (!roleName) return;

        this.rr.getReportsDropdownByRole(roleName).subscribe((reports) => {
          this.reportList = reports;
        });
      })
    );
     setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  onSearch(): void {
    this.spinner.show();
    const roleArr: DropdownItem[] = this.filterForm.value.role || [];
    const reportArr: DropdownItem[] = this.filterForm.value.reportName || [];

    const roleName = roleArr?.[0]?.item_text || '';
    const reportName = reportArr?.[0]?.item_text || '';

    this.loadTable(roleName, reportName);
     setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }

  onReset(): void {
    this.spinner.show();
    this.filterForm.reset({ role: [], reportName: [] });
    this.reportList = [];
    this.loadTable('', '');
  }

  private loadTable(roleName: string, reportName: string): void {
    this.isLoading = true;

    this.sub.add(
      this.rr.getGroupedTableRows(roleName, reportName).subscribe({
        next: (rows) => {
          this.tableData = rows;
          this.currentPage = 1;
          this.updatePagedData();
          this.isLoading = false;
        },
        error: (err) => {
          console.error(err);
          this.isLoading = false;
          this.tableData = [];
          this.pagedData = [];
        },
      })
    );
     setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }

  // pagination
  get totalPages(): number {
    return Math.ceil(this.tableData.length / this.itemsPerPage) || 1;
  }

  updatePagedData(): void {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    this.pagedData = this.tableData.slice(start, end);
  }

  changePage(page: number): void {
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

  // actions
  // addRoleModal(): void {
  //   this.dialog.open(AddRoleComponent, {
  //      width: '90%',
  //      maxHeight:'200vh',
  //       maxWidth: '100vw',
  //      disableClose: true });
  // }
addRoleModal(): void {
  const dialogRef = this.dialog.open(AddRoleComponent, {
    width: '90%',
    maxWidth: '100vw',
    disableClose: true,
  });
  dialogRef.afterClosed().subscribe((ok) => {
    if (ok === true) {
      this.onSearch(); 
    }
  });
}



  EditRoleModal(row: GroupedRoleRow): void {
    const dialogRef = this.dialog.open(EditRoleComponent, {
      width: '90%',
      maxWidth: '100vw',
      // maxHeight:'100vh',
      disableClose: true,
      data: {
        roleName: row.roleName,
        roleId: row.roleId,
        reportData: row.reports, // ✅ send full report list to edit
      }
    });

    dialogRef.afterClosed().subscribe((ok) => {
      if (ok === true) this.onSearch();
    });
  }

deleteRoleModal(row: any): void {
  const dialogRef = this.dialog.open(DeleteRoleComponent, {
    width: '500px',
    disableClose: true,
    data: row // OR data:{rowData:row}
  });

  dialogRef.afterClosed().subscribe((ok) => {
    if (ok === true) {
      this.onSearch(); // ✅ refresh table
    }
  });
}

}
