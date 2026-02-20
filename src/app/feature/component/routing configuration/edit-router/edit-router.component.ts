import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

export type RouteRule = {
  id: string;        // ✅ add this
  pattern: string;
  destination: string;
  priority: number;
  protocol: string;
  active: boolean;
  updatedAt?: string;
};


@Component({
  standalone: true,
  selector: 'app-edit-router',
  imports: [CommonModule, FormsModule, MatDialogModule,NgxSpinnerModule],
  templateUrl: './edit-router.component.html',
  styleUrl: './edit-router.component.scss',
})
export class EditRouterComponent {
  title = 'Edit Routing Rule';

  // editing form (copy of selected rule)
  form: RouteRule;

  // example protocol values
  protocolOptions = ['MAP', 'MAP/SIGTRAN'];

  constructor(
    private spinner: NgxSpinnerService,
    private dialogRef: MatDialogRef<EditRouterComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { rule: RouteRule; title?: string }
  ) {
    this.title = data?.title || this.title;
    // IMPORTANT: clone so cancel doesn't change table
    this.form = { ...data.rule };
  }

  close(): void {
    this.dialogRef.close();
  }

  save(): void {
    this.spinner.show();
    if (!this.form.pattern?.trim()) return alert('GT Pattern is required');
    if (!this.form.destination?.trim()) return alert('Destination is required');
    if (this.form.priority == null || this.form.priority < 0) return alert('Priority must be 0 or more');

    this.dialogRef.close(this.form); // return updated object
      setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }
}
