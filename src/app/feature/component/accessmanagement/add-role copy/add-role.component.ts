
import { Component, Inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IDropdownSettings, NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';

import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
// import { MatSnackBar } from '@angular/material/snack-bar';

import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { EndpointsService } from '../../../../core/services/endpoints.service';
import { BackendapiService } from '../../../../core/services/backendapi.service';
import { DropdownReport } from '../edit-role/edit-role.component';

@Component({
  selector: 'app-add-role',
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
  templateUrl: './add-role.component.html',
  styleUrl: './add-role.component.scss'
})
export class AddRoleComponent implements OnInit {
loadPage!: boolean;
  roleForm!: FormGroup;
  roleData!:any;
  submitted = false;
  roleDataList: any = [];
  public reportNameFilterPlaceholder = 'Search Report Name';
  public reportNameCheckFields: Object = { text: 'reportName', value: 'reportId' }
  public reportNameCheckWaterMark = 'Select Report Name';
  selectedReportName: any = [];
  reportNameMultiSelectAction!: boolean;
  globalReportNameSelected: string = '';
  alreadySelectedReportName: any = [];
  spinner1 = 'sp1';

  selectedRoleName: any = [];
  public roleNameFilterPlaceholder = 'Search Role Name';
  public roleNameCheckFields = { text: 'roleName', value: 'roleName' }
  public roleNameCheckWaterMark = 'Select Role Name';
  alreadySelectedRoleName: any = [];
  roleNameMultiSelectAction!: boolean;
  globalRoleNameSelected: string = '';
  public enableGroupCheckBox: boolean = true;
  public mode!: string;
  unique: any ;
  multiselectListSettings5: IDropdownSettings = {};
  reportName: any;
  selectedReasonTypes: any;
  roleTypeValue:any;
  roleTypeApiValue:any;
  hpmnCountryData: any = [];
  selectedHpmnCountries: any = [];
  dropdownSettings: IDropdownSettings = {};

 reportOptions: DropdownReport[] = [];


  constructor(private router: Router, private fb: FormBuilder,
    private dialogRef: MatDialogRef<AddRoleComponent>,
    private endPointService: EndpointsService, @Inject(MAT_DIALOG_DATA) public data: any,
    private backendApiservice: BackendapiService, private formBuilder: FormBuilder
  ) {

  }


  ngOnInit(): void {
    // this.spinner.show();
    // Ensure form is ready
  this.createRoleForm();
    this.multiselectListSettings5 = {
       // or false if multiple selection is allowed
  idField: 'item_id',           // map reportId
  textField: 'item_text',       // map reportName
  selectAllText: 'Select All',
  unSelectAllText: 'Unselect All',
  itemsShowLimit: 1,
  allowSearchFilter: true
};
  // Multiselect settings for HPMN Country
 this.dropdownSettings = {
  singleSelection: false,
  idField: 'orgId',
  textField: 'country_name',
  selectAllText: 'Select All',
  unSelectAllText: 'UnSelect All',
  itemsShowLimit: 5,
  allowSearchFilter: true
};

    // Call API to populate country list
    this.loadHpmnCountries(); // Call the new method to fetch countries

    this.mode = 'CheckBox';
    // this.getApiOnLoad();
    this.getgetRoleTypeDrodownValue();
    // setTimeout(() => {
    //   this.spinner.hide();
    // }, 1000);

  }






  createRoleForm() {
    this.roleForm = this.formBuilder.group({
      reportName: ['', Validators.required],
      roleName: ['', Validators.required],
      roleType: ['', Validators.required],
      hpmnCountry: ['', Validators.required] 
    });
  }

  get f() {
    return this.roleForm.controls;
  }

  getRoleTypeValue(e:any){
    this.roleTypeValue=e.target.value;
    this.getApiOnLoad(this.roleTypeValue);

  }

  getgetRoleTypeDrodownValue(){
    const apiUrl = this.endPointService.URL_getgetRoleTypeDrodownValue;
    this.backendApiservice.callToApi(apiUrl).subscribe(response => {
      this.roleTypeApiValue = response.map((item: any) => item.role_type.trim());
    })

  }

 loadHpmnCountries() {
    this.backendApiservice.callToApi('http://44.231.6.59:8080/GLR/AccessManagementNew?reportType=createRole&roleName=weded')
      .subscribe({
        next: (res) => {
        // Directly bind API response to the dropdown
        this.hpmnCountryData = res.map((item: any) => ({
          orgId: item.orgId,
          country_name: item.country_name
        }));
      },
      error: (err) => {
        console.error('Error loading HPMN countries:', err);
      }
    });
}

onCountrySelect(item: any) {
    console.log('Selected:', item);
  }

  onCountryDeSelect(item: any) {
    console.log('Deselected:', item);
  }

  onCountrySelectAll(items: any) {
    console.log('All Selected:', items);
  }

  onCountryDeSelectAll(items: any) {
    console.log('All Deselected:', items);
  }

  async getApiOnLoad(value: any) {
  // Show spinner if needed
  // this.spinner.show();

  const apiUrl = this.endPointService.URL_getReportsBasedOnRoleType + '&roleType=' + value;

  this.backendApiservice.callToApi(apiUrl).subscribe((response: any[]) => {
    this.roleData = response;

    // Ensure response is an array of { reportName, reportId }
    if (Array.isArray(response)) {
      // Map response to dropdown format
      this.unique = response.map(item => ({
        item_id: item.reportId,
        item_text: item.reportName
      }));

      // Remove duplicates by reportId
      this.unique = this.unique.filter(
        (item:any, index:any, self:any) =>
          index === self.findIndex((t:any) => t.item_id === item.item_id)
      );

      console.log('Dropdown Report List:', this.unique);
    }

    // Hide spinner after API load
    setTimeout(() => {
      // this.spinner.hide();
    }, 500);
  });


  this.loadPage = true;
}

  OnChangeProtocol1(event: any) {
    this.reportName = event.reportId;

    console.log('thid.reportn', this.reportName)



    // if(event.val){

    //   let top_ten_inbound_bar = this.endPointService.MSG_TYPE_VALUES_URL  +  '&protocol=MAP';
    // this.backendApiService.callToApi(top_ten_inbound_bar).subscribe((data) => {
    //   // this.msgTypeValues = data.DashboardSummary;
    // });

    // }

  }



  onClose() {
    this.dialogRef.close('close');
  }

//   Onsubmit() {
//   this.submitted = true;

//   if (this.roleForm.invalid) {
//     return;
//   }

//   let vales = '';

//   const selectedReports = this.roleForm.get('reportName')?.value;

//   if (!selectedReports || selectedReports.length === 0) {
//     vales += '&reportId=';
//   } else {
//     // Collect item_id values instead of reportId
//     const reportIds = selectedReports.map((r: any) => r.item_id);
//     vales += '&reportId=' + reportIds.join(',');
//   }

//   this.spinner.show();

  

//   const apiUrl =
//     this.endPointService.URL_Update_role +
//     '&roleName=' + this.roleForm.get('roleName')?.value +
//     '&roleType=' + this.roleForm.get('roleType')?.value +
//     vales;

//   console.log('API URL:', apiUrl);

//   this.backendApiservice.callToApi(apiUrl).subscribe(response => {
//     if (response === null) {
//       // this.snackBar.open(
//       //   "Add Role failed, please contact Administrator",
//       //   "close",
//       //   { duration: 3000 }
//       // );
//       setTimeout(() => this.spinner.hide(), 3000);
//       return;
//     } else {
//       alert("Role Craeted Successfully");
//       this.onReset();
//       // this.snackBar.open(response.message, "close", { duration: 3000 });
//       setTimeout(() => this.spinner.hide(), 1000);
//       this.dialogRef.close();
//     }
//   });
// }


Onsubmit() {
  this.submitted = true;

  if (this.roleForm.invalid) {
    return;
  }

  let vales = '';

  const selectedReports = this.roleForm.get('reportName')?.value;
  const selectedCountries = this.roleForm.get('hpmnCountry')?.value;

  if (!selectedReports || selectedReports.length === 0) {
    vales += '&reportId=';
  } else {
    const reportIds = selectedReports.map((r: any) => r.item_id);
    vales += '&reportId=' + reportIds.join(',');
  }

  // Get selected HPMN country orgIds
  let countryOrgIds = '';
  if (!selectedCountries || selectedCountries.length === 0) {
    countryOrgIds = '';
  } else {
    const orgIds = selectedCountries.map((c: any) => c.orgId);
    countryOrgIds = orgIds.join(',');
  }

  // this.spinner.show();

  const roleName = this.roleForm.get('roleName')?.value;
  const roleType = this.roleForm.get('roleType')?.value;

  // First API call - Update role
  const firstApiUrl =
    this.endPointService.URL_Update_role +
    '&roleName=' + roleName +
    '&roleType=' + roleType +
    vales;

  console.log('First API URL:', firstApiUrl);

  this.backendApiservice.callToApi(firstApiUrl).subscribe(firstResponse => {
    if (firstResponse === null) {
      // this.snackBar.open(
      //   "Add Role failed, please contact Administrator",
      //   "close",
      //   { duration: 3000 }
      // );
      // setTimeout(() => this.spinner.hide(), 3000);
      return;
    } else {
      // First API successful, now call second API
      this.callSecondApi(roleName, countryOrgIds);
    }
  });
}

// Method to call the second API
callSecondApi(roleName: string, countryOrgIds: string) {
  // Only call second API if there are selected countries
  if (!countryOrgIds) {
    alert("Role Created Successfully");
    this.onReset();
    // setTimeout(() => this.spinner.hide(), 1000);
    this.dialogRef.close();
    return;
  }

  const secondApiUrl = 
    `http://44.231.6.59:8080/SORDASHBOARD/AccessManagementNew?reportType=inserthpmnConfigDetails&roleName=${encodeURIComponent(roleName)}&hpmnCountry=${countryOrgIds}`;

  console.log('Second API URL:', secondApiUrl);

  this.backendApiservice.callToApi(secondApiUrl).subscribe(secondResponse => {
    if (secondResponse === null) {
      // this.snackBar.open(
      //   "Role created but HPMN Country configuration failed",
      //   "close",
      //   { duration: 3000 }
      // );
      alert("Role created but HPMN Country configuration failed");
    } else {
      alert("Role Created Successfully with HPMN Countries");
      // this.snackBar.open("Role Created Successfully with HPMN Countries", "close", { duration: 3000 });
    }
    
    this.onReset();
    // setTimeout(() => this.spinner.hide(), 1000);
    this.dialogRef.close();
  }, error => {
    console.error('Error in second API call:', error);
    alert("Role created but HPMN Country configuration failed");
    this.onReset();
    // setTimeout(() => this.spinner.hide(), 1000);
    this.dialogRef.close();
  });
}


  deleteItem(val: any, arr: any[]) {
    const index = arr.indexOf(val);
    if (index !== -1) {
      arr.splice(index, 1);
    }
  }




  goBack() {
    this.dialogRef.close();
  }
  onReset(){
     let currentUrl = this.router.url;
    this.router.routeReuseStrategy.shouldReuseRoute = () => false;
    this.router.onSameUrlNavigation = 'reload';
    this.router.navigate([currentUrl]);

  }

}



