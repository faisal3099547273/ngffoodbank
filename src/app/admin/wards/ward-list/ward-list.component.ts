// import { Component, OnInit } from '@angular/core';
import { Component, OnInit, Renderer2, ElementRef,ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
// import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { WardserviceService } from '../wardservice.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Select2OptionData } from 'ng2-select2';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { ukTelephoneValidator, ukPostcodeValidator } from '../../../shared/custom-validators';
import { ReferrersService } from '../../referrers/referrers.service';
import { isInteger } from '@ng-bootstrap/ng-bootstrap/util/util';
import { Wards } from '../wards';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare function remove_receiver_fields(fields): any;
declare function formatDate(date, format): any;
declare var $;
@Component({
  selector: 'app-ward-list',
  templateUrl: './ward-list.component.html',
  styleUrls: ['./ward-list.component.css']
})
export class WardListComponent implements OnInit {

  title = 'All Wards';
  searchTerm: string;
	response: any;
	ward: any;
  private page: number = 0;
  AddWardForm: FormGroup;
  EditWardForm: FormGroup;
  error: boolean = false;
	error_message: string = "";
  Uid:number=0;
  warTitle = 'title';
  constructor(private titleService: Title, private route: ActivatedRoute, private router: Router, private WardserviceService: WardserviceService, private formBuilder: FormBuilder, private authService: AuthenticationService,private renderer: Renderer2, private el: ElementRef) { }
  ngOnInit() {

    $('#loader').show();
		this.title = this.authService.generatePageTitle(this.title);
		this.titleService.setTitle(this.title);
		let page = this.route.snapshot.params['page'];
		if (typeof page !== "undefined") this.page = page;
		this.listAllWard();
    this.validateadAddWardForm();
    this.validateadEditWardForm();
	
  }

  get fbc() { return this.AddWardForm.controls; }

	validateadAddWardForm(): void {
		this.AddWardForm = this.formBuilder.group({
			title: ['',[Validators.required]],
		});
    
	}
  get fbce() { return this.EditWardForm.controls; }

  validateadEditWardForm(): void {
		this.EditWardForm = this.formBuilder.group({
			title: [''],
		});
	}

  listAllWard(page = ''){
    $('#loader').show();
    if(page!== ''){
      this.page = 0;
    }  
      this.WardserviceService.listWard(this.searchTerm, this.page)
        .subscribe((result) => {
        this.response = result;
        this.ward = this.response.data;
      
        table_responsive();
        $('#loader').hide();
      },() => {
        $('#loader').hide();
      });	
      
    }
  

    deleteWard(id: number) {
      if (window.confirm('Are you sure you want to delete this ward?')) {
        this.WardserviceService.deleteWard(id).subscribe(
          result => {
            if (result.success) {
              _notificaiton("success", result.message)
              this.listAllWard();
            } else {
              _notificaiton("error", result.message)
            }
          }
        );
      }
    }

    addWard(){

      $("#addWard").modal("show");
    }

    editWard(id: number){
      this.WardserviceService.editWard(id).subscribe(
        result => {
          if (result.success) {
           
              this.response   = result.data;
              this.warTitle = this.response.title;
              this.Uid = this.response.id;
          } else {
            _notificaiton("error", result.message)
          }
        }
      );
      $("#editWard").modal("show");

    }


    onSubmitCheckin(AddWardForm: Wards, submit_continue: number){

	
      if (!this.AddWardForm.valid) { return; }
      $('#loader').show();
  
      let formData = new FormData();
      Object.entries(this.AddWardForm.value).forEach(
        ([key, value]: any[]) => {
  
          formData.set(key, value);
  
        }
      );
      this.WardserviceService.addWard(formData).subscribe(
        res => {
          
          if (res.success) {
            this.error = false;
            this.listAllWard();
            $("#addWard").modal('hide');
            $('#loader').hide();
            _notificaiton("success", res.message);
          } else {
            this.error = true;
            $("#addWard").modal('hide');
            $('#loader').hide();
          
            _notificaiton("error", res.message)
          }
          $('#loader').hide();
        },
        err => {
          this.error = true;
          $('#loader').hide();
          if (err instanceof HttpErrorResponse) {
            if (err.status == 422) {
              _notificaiton("error", err.error);
            } else {
              _notificaiton("error", err.statusText);
            }
          }
        }
      );
    }
  

    onSubmitedit(EditWardForm: Wards, submit_continue: number){

	
      if (!this.EditWardForm.valid) { return; }
      $('#loader').show();
  
      let formData = new FormData();
      Object.entries(this.EditWardForm.value).forEach(
        ([key, value]: any[]) => {
  
          formData.set(key, value);
  
        }
      );
      this.WardserviceService.updateWard(formData,this.Uid).subscribe(
        res => {
          
          if (res.success) {
            this.error = false;
            this.listAllWard();
            $("#editWard").modal('hide');
            $('#loader').hide();
            _notificaiton("success", res.message);
          } else {
            this.error = true;
            $("#editWard").modal('hide');
            $('#loader').hide();
          
            _notificaiton("error", res.message)
          }
          $('#loader').hide();
        },
        err => {
          this.error = true;
          $('#loader').hide();
          if (err instanceof HttpErrorResponse) {
            if (err.status == 422) {
              _notificaiton("error", err.error);
            } else {
              _notificaiton("error", err.statusText);
            }
          }
        }
      );
    }
  

}
