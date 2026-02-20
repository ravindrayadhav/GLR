import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { RolesReportsService } from '../../../../core/services/roles-reports.service';

export interface DeleteRoleRow {
  roleName: string;
  roleId?: string;
  reportId?: string;

  // if you are passing grouped role row:
  reports?: Array<{ reportId: string; reportName: string; roleId: string }>;

  // if you are passing old structure:
  reportData?: Array<{ reportId: string; reportName: string; roleId: string }>;
}

@Component({
  selector: 'app-delete-role',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './delete-role.component.html',
  styleUrl: './delete-role.component.scss'
})
export class DeleteRoleComponent implements OnInit {
  isDeleting = false;

  // extracted values
  roleId = '';
  reportId = '';
  userName = '';

  constructor(
    private dialogRef: MatDialogRef<DeleteRoleComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private rr: RolesReportsService
  ) {}

  ngOnInit(): void {
    const row: DeleteRoleRow = this.data?.rowData ?? this.data ?? {};

    // ✅ userName = roleName (as in your API)
    this.userName = String(row?.roleName ?? '').replace(/['"]/g, '').trim();

    // ✅ roleId + reportId resolve from different possible shapes
    const fromReports = row?.reports?.[0] || row?.reportData?.[0];

    this.roleId = String(row?.roleId ?? fromReports?.roleId ?? '').trim();
    this.reportId = String(row?.reportId ?? fromReports?.reportId ?? '').trim();
  }

  clickNo(): void {
    this.dialogRef.close(false);
  }

  clickYes(): void {
    if (!this.roleId || !this.reportId || !this.userName) {
      alert('Missing roleId/reportId/userName');
      return;
    }

    this.isDeleting = true;

    // ✅ CALL delete API
    this.rr.deleteRole(this.roleId, this.reportId, this.userName).subscribe({
      next: (res: any) => {
        this.isDeleting = false;

        const ok = res?.status === true || res?.status === 'true';
        if (!ok) {
          alert(res?.msg || 'Failed to delete role');
          this.dialogRef.close(false);
          return;
        }

        alert(res?.msg || 'Role Deleted Successfully');
        this.dialogRef.close(true); // ✅ parent refresh
      },
      error: (err) => {
        console.error(err);
        this.isDeleting = false;
        alert('Delete Role API error');
        this.dialogRef.close(false);
      }
    });
  }
}
