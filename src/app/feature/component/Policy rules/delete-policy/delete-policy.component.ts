import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

export type PolicyRule = {
  id: string;
  ruleName: string;
  matchCondition: string;
  matchValue: string;
  action: string;
  priority: number;
  enabled: boolean;
  updatedAt?: string;
};

@Component({
  standalone: true,
  selector: 'app-delete-policy',
  imports: [CommonModule, MatDialogModule,NgxSpinnerModule],
  templateUrl: './delete-policy.component.html',
  styleUrl: './delete-policy.component.scss',
})
export class DeletePolicyComponent {
  title = 'Delete Policy Rule';

  constructor(
    private spinner: NgxSpinnerService,
    private dialogRef: MatDialogRef<DeletePolicyComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: { title?: string; rule: PolicyRule }
  ) {
    if (data?.title) this.title = data.title;
  }

  close(): void {
    this.dialogRef.close(false);
  }

  confirm(): void {
    this.spinner.show();
    this.dialogRef.close(true);
     setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }
}
