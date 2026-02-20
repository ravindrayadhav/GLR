// ✅ FULL WORKING: delete-user.component.ts (STANDALONE)
// Uses service + gets userId from dialog data
// Closes dialog with true after successful delete so parent can refresh table

import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { UserManagementApiService } from '../../../../core/services/user-management-api.service';

@Component({
  selector: 'app-delete-user',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './delete-user.component.html',
  styleUrls: ['./delete-user.component.scss'],
})
export class DeleteUserComponent {
  isDeleting = false;

  // supports both: data:{row} OR data:row
  row: any;

  constructor(
    private dialogRef: MatDialogRef<DeleteUserComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private userApi: UserManagementApiService
  ) {
    this.row = data?.row ?? data;
  }

  cancel() {
    this.dialogRef.close(false);
  }

  onDelete() {
    const userId = String(this.row?.userId ?? this.row?._raw?.userId ?? '');
    if (!userId) {
      alert('UserId not found');
      return;
    }

    this.isDeleting = true;

    this.userApi.deleteUser(userId).subscribe({
      next: (res: string) => {
        console.log('deleteuser response:', res);
        alert('User Deleted Successfully');
        this.isDeleting = false;

        // ✅ return true so parent refreshes list
        this.dialogRef.close(true);
      },
      error: (err) => {
        console.error('deleteuser error:', err);
        alert('Delete failed');
        this.isDeleting = false;
      },
    });
  }
}
