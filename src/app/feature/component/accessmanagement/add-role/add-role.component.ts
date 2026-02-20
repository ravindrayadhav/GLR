import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { IDropdownSettings, NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';

import { DropdownItem, RolesReportsService } from '../../../../core/services/roles-reports.service';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';
@Component({
  selector: 'app-add-role',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, NgMultiSelectDropDownModule],
  templateUrl: './add-role.component.html',
  styleUrl: './add-role.component.scss',
})
export class AddRoleComponent implements OnInit, OnDestroy {
  private sub = new Subscription();

  roleForm!: FormGroup;
  submitted = false;

  // dropdown data
  roleTypeOptions: DropdownItem[] = [];
  reportOptions: DropdownItem[] = [];

  // loading flags
  isLoadingRoleTypes = false;
  isLoadingReports = false;

  isSaving = false;
  // ✅ Settings (NOTE: ng-multiselect returns ARRAY even for singleSelection)
  roleTypeSettings: IDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'item_text',
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
    itemsShowLimit: 1,
  };

  reportSettings: IDropdownSettings = {
    singleSelection: false, // allow multi reports
    idField: 'id',
    textField: 'item_text',
    allowSearchFilter: true,
    enableCheckAll: true,
    selectAllText: 'Select All',
    unSelectAllText: 'Unselect All',
    closeDropDownOnSelection: false,
    itemsShowLimit: 2,
  };

  constructor(
    private spinner: NgxSpinnerService,
    private fb: FormBuilder,
    private rr: RolesReportsService,
    private dialogRef: MatDialogRef<AddRoleComponent>
  ) {}

  ngOnInit(): void {
    
    this.roleForm = this.fb.group({
      roleName: ['', Validators.required],

      // ng-multiselect always gives array
      roleType: [[], Validators.required],     // single selection -> [DropdownItem]
      reportName: [[], Validators.required],   // multi selection -> DropdownItem[]
    });

    // ✅ load role types dropdown
    this.loadRoleTypes();

    // ✅ when roleType changes -> auto load reports dropdown
    this.sub.add(
      this.roleForm.get('roleType')!.valueChanges.subscribe((arr: DropdownItem[]) => {
        const roleType = arr?.[0]?.item_text || '';
        // reset report dropdown
        this.reportOptions = [];
        this.roleForm.patchValue({ reportName: [] }, { emitEvent: false });

        if (!roleType) return;
        this.loadReports(roleType);
      })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  get f() {
    return this.roleForm.controls;
  }

  private loadRoleTypes(): void {
    this.isLoadingRoleTypes = true;

    this.sub.add(
      this.rr.getRoleTypes().subscribe({
        next: (list) => {
          this.roleTypeOptions = list;
          this.isLoadingRoleTypes = false;
        },
        error: (err) => {
          console.error('getAllRoleType error', err);
          this.isLoadingRoleTypes = false;
        },
      })
    );
  }

  private loadReports(roleType: string): void {
    this.isLoadingReports = true;

    this.sub.add(
      this.rr.getReportsByRoleType(roleType).subscribe({
        next: (list) => {
          this.reportOptions = list;
          this.isLoadingReports = false;
        },
        error: (err) => {
          console.error('getReportsBasedOnRoleType error', err);
          this.isLoadingReports = false;
        },
      })
    );
  }

  /** ✅ Submit => CALL createRole API */
  Onsubmit(): void {
    this.spinner.show();
    this.submitted = true;
    if (this.roleForm.invalid) return;

    const roleName = String(this.roleForm.value.roleName || '').trim();
    const selectedReports: DropdownItem[] = this.roleForm.value.reportName || [];

    const reportIdsCsv = selectedReports.map((x) => x.id).join(',');

    if (!reportIdsCsv) return;

    this.isSaving = true;

    // ✅ CALL API: reportType=createRole&roleName=...&reportId=8,1
    this.sub.add(
      this.rr.createRole(roleName, reportIdsCsv).subscribe({
        next: (res: any) => {
          this.isSaving = false;

          if (!res || res.status === false || res.status === 'false') {
            alert(res?.msg || 'Create Role failed');
            return;
          }

          alert(res?.msg || 'Role Created Successfully');

          // ✅ close with true so parent refreshes table
          this.dialogRef.close(true);
        },
        error: (err) => {
          console.error(err);
          this.isSaving = false;
          alert('Create Role API error');
        },
      })
    );
    setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }

  goBack(): void {
    this.dialogRef.close(false);
  }
}
