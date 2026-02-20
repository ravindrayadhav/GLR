import { Component, OnInit } from '@angular/core';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from "@angular/material/dialog";
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-dialog-box',
  standalone: true,
  imports: [],
  templateUrl: './add-dialog-box.component.html',
  styleUrl: './add-dialog-box.component.scss'
})
export class AddDialogBoxComponent implements OnInit {

constructor(private dialogRef: MatDialogRef<AddDialogBoxComponent>,  private dialog: MatDialog,private router:Router) { }

  ngOnInit(): void {
  }
  onClose(){
    this.dialogRef.close();
    let currentUrl = this.router.url;
    this.router.routeReuseStrategy.shouldReuseRoute = () => false;
    this.router.onSameUrlNavigation = 'reload';
    this.router.navigate([currentUrl]);
  }
 
}
