import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

export type RouteRule = {
  pattern: string;
  destination: string;
  priority: number;
  protocol: string;
  active: boolean;
};

@Component({
  standalone: true,
  selector: 'app-delete-router',
  imports: [CommonModule, MatDialogModule,NgxSpinnerModule],
  templateUrl: './delete-router.component.html',
  styleUrl: './delete-router.component.scss',
})
export class DeleteRouterComponent {
  title = 'Delete Routing Rule';

  constructor(
    private spinner: NgxSpinnerService,
    private dialogRef: MatDialogRef<DeleteRouterComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { rule: RouteRule; title?: string }
  ) {
    if (data?.title) this.title = data.title;
  }

  cancel(): void {
    this.dialogRef.close(false);
  }

  confirmDelete(): void {
    this.spinner.show();
    this.dialogRef.close(true);
     setTimeout(() => {
      this.spinner.hide();
    }, 1000)
    
  }
}
