import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

export type AddRouteResult = {
  pattern: string;
  destinationHlr: string;
  priority: number;
};

@Component({
  standalone: true,
  selector: 'app-add-router',
  imports: [CommonModule, FormsModule,NgxSpinnerModule],
  templateUrl: './add-router.component.html',
  styleUrl: './add-router.component.scss',
})
export class AddRouterComponent {
  title = 'Add New Routing Rule';

  // dropdown values (change if you need)
  hlrOptions = ['HLR-Primary', 'HLR-Secondary', 'HLR-US'];

  form: AddRouteResult = {
    pattern: '',
    destinationHlr: 'HLR-Primary',
    priority: 100,
  };

  constructor(
    private spinner: NgxSpinnerService,
    private dialogRef: MatDialogRef<AddRouterComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { title?: string } | null
  ) {
    if (data?.title) this.title = data.title;
  }

  close(): void {
    this.dialogRef.close();
  }

  submit(): void {
    this.spinner.show();
    // basic validation similar to real UI
    if (!this.form.pattern.trim()) {
      alert('Please enter GT Pattern');
      return;
    }
    if (!this.form.destinationHlr) {
      alert('Please select Destination HLR');
      return;
    }
    if (this.form.priority == null || this.form.priority < 0) {
      alert('Priority must be 0 or more');
      return;
    }

    // return to parent
    this.dialogRef.close(this.form);
     setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }
}
