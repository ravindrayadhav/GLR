import { CommonModule } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { IDropdownSettings, NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';

import { RolesReportsService } from '../../../../core/services/roles-reports.service';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';
export type DropdownReport = { reportId: string; reportName: string };
export type RowReport = { reportId: string; reportName: string; roleId?: string };

export interface EditRoleRow {
  roleName: string;
  roleId?: string;
  reportData?: RowReport[];
}

@Component({
  selector: 'app-edit-role',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgMultiSelectDropDownModule],
  templateUrl: './edit-role.component.html',
  styleUrl: './edit-role.component.scss',
})
export class EditRoleComponent implements OnInit, OnDestroy {
  editroleForm!: FormGroup;
  submitted = false;
  isSaving = false;

  private sub = new Subscription();

  // ✅ Dropdown options must be filled for dropdown to show
  reportOptions: DropdownReport[] = [];

  // ✅ Multi select config
  multiselectListSettings5: IDropdownSettings = {
    singleSelection: false,
    idField: 'reportId',
    textField: 'reportName',
    selectAllText: 'Select All',
    unSelectAllText: 'Unselect All',
    enableCheckAll: true,
    allowSearchFilter: true,
    itemsShowLimit: 2,
    closeDropDownOnSelection: false,
   
  };

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<EditRoleComponent>,
    @Inject(MAT_DIALOG_DATA) public itemData: EditRoleRow,
    private rr: RolesReportsService,
    private spinner: NgxSpinnerService,
  ) {}

  ngOnInit(): void {
    this.editroleForm = this.fb.group({
      roleId: [this.getRoleIdFromRow(this.itemData), Validators.required],
      roleName: [this.getRoleNameFromRow(this.itemData), Validators.required],

      // ✅ IMPORTANT: dropdown value must be array of objects [{reportId, reportName}]
      reportName: [[], Validators.required],
    });

    // ✅ Load dropdown list using RolesReportsService (roleName filter)
    this.loadReportsDropdownByRole();
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  get f() {
    return this.editroleForm.controls;
  }

  // -------------------- DROPDOWN LOAD --------------------
  private loadReportsDropdownByRole(): void {
    const roleName = this.getRoleNameFromRow(this.itemData);

    // ✅ load reports using roleName, reportName param left empty
    this.sub.add(
      this.rr.getAll(roleName, '').subscribe({
        next: (res: any) => {
          const key = Object.keys(res || {})[0];
          const reportsArr = key ? res[key] : [];

          // ✅ Create dropdown list
          this.reportOptions = (reportsArr || []).map((r: any) => ({
            reportId: String(r.reportId),
            reportName: String(r.reportName),
          }));

          // ✅ Preselect based on row.reportData
          const selectedIds = new Set(
            (this.itemData?.reportData || []).map((x) => String(x.reportId))
          );

          // ✅ IMPORTANT: preselect using SAME OBJECTS from reportOptions
          const selected = this.reportOptions.filter((x) => selectedIds.has(x.reportId));

          this.editroleForm.patchValue({ reportName: selected });
        },
        error: (err) => {
          console.error('Report dropdown API error:', err);

          // fallback selection from row itself (still shows selected values)
          const fallbackSelected = (this.itemData?.reportData || []).map((r) => ({
            reportId: String(r.reportId),
            reportName: String(r.reportName),
          }));
          this.editroleForm.patchValue({ reportName: fallbackSelected });
        },
      })
    );
  }

  // -------------------- UPDATE --------------------
onInsert(): void {
  this.spinner.show();
    this.submitted = true;
    if (this.editroleForm.invalid) return;

    this.isSaving = true;

    const roleId = String(this.editroleForm.value.roleId || '').trim();
    const roleName = String(this.editroleForm.value.roleName || '').trim();

    const selectedReports: DropdownReport[] = this.editroleForm.value.reportName || [];
    const reportIds = selectedReports
      .map((r) => String(r.reportId))
      .filter(Boolean)
      .join(',');

    if (!reportIds) {
      this.isSaving = false;
      alert('Please select at least one report');
      return;
    }

    this.rr.updateRole(roleId, roleName, reportIds).subscribe({
      next: (res: any) => {
        this.isSaving = false;

        const ok = res?.status === true || res?.status === 'true';
        if (!ok) {
          alert(res?.msg || 'Update Role failed');
          this.dialogRef.close(false);
          return;
        }

        alert('Role Updated Successfully');
        this.dialogRef.close(true);
      },
      error: (err) => {
        console.error(err);
        this.isSaving = false;
        alert('Update Role API error');
        this.dialogRef.close(false);
      },
    });
      setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }


  onClose(): void {
    this.dialogRef.close(false);
  }

  // -------------------- HELPERS --------------------
  private getRoleIdFromRow(row: any): string {
    if (row?.roleId) return String(row.roleId);
    if (row?.reportData?.length && row.reportData[0]?.roleId != null) return String(row.reportData[0].roleId);
    return '';
  }

  private getRoleNameFromRow(row: any): string {
    return String(row?.roleName ?? '').trim();
  }
}
