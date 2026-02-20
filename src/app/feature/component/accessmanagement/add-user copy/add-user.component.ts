import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';

import { MAT_DIALOG_DATA, MatDialog, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';          // ✅ ADD
import { MatButtonModule } from '@angular/material/button';      // ✅ ADD

import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { AddDialogBoxComponent } from '../add-dialog-box/add-dialog-box.component';

@Component({
  selector: 'app-add-user',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,

    MatDialogModule,      // ✅ needed for dialog directives/providers in standalone
    MatIconModule,        // ✅ required for <mat-icon>
    MatButtonModule,      // ✅ required for mat-icon-button

    NgMultiSelectDropDownModule
  ],
  templateUrl: './add-user.component.html',
  styleUrl: './add-user.component.scss'
})
export class AddUserComponent implements OnInit {
  addUserFormGroup!: FormGroup;
  submitted = false;

  constructor(
    private dialog: MatDialog,
    private formBuilder: FormBuilder,
    public dialogRef: MatDialogRef<AddUserComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.addUserFormGroup = this.formBuilder.group({
      userName: ['', Validators.required],
      password: ['', Validators.required],
      emailId: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', Validators.required],
      RollName: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
    });
  }

  get f() {
    return this.addUserFormGroup.controls;
  }

  onAdd(): void {
    this.submitted = true;
    if (this.addUserFormGroup.invalid) return;

    const userData = this.addUserFormGroup.value;
    console.log('User Data:', userData);

    this.dialog.open(AddDialogBoxComponent, {
      width: '600px',
      panelClass: 'custom-modalbox',
      data: userData,
      disableClose: true,
    });
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
