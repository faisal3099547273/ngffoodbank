import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { AuthenticationService } from '../../authentication/authentication.service';
import { environment } from '../../../environments/environment';
import { ReceiversService } from '../case-management/receivers.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { Select2OptionData } from 'ng2-select2';
declare var $;

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  title = 'Admin Panel';
  schedualepacke:any = '';
  authPcake:any = '';
  setsubPacked:any = '';
  review_date:any = '';
  reviewReceiver:any = '';
  record_detail: any = [];
	receiver_schedule: any = [];
	addReceiverForm: FormGroup;
	referrers: Array<Select2OptionData>;
		companyReferrers: Array<Select2OptionData>;
  authorization = {
		dashboard: false,
		donor_management: false,
		donation_management: false,
		receiver_management: false,
		referrer_management: false,
		item_management: false,
		donation_parcel_management: false,
		staff_management: false,
		user_management: false,
		report_management: false,
		settings: false,
		company_management: false,
		role_capabilities: false,
  }
  constructor(private formBuilder: FormBuilder,private titleService: Title, private authService: AuthenticationService,private receiversService: ReceiversService,private router: Router) { }

  ngOnInit() {
	  this.title = this.authService.generatePageTitle( this.title );
	  this.titleService.setTitle(this.title);
	  $('#loader').hide();
	  this.authPcake = this.authService.getWebSetting('package');
	  this.schedualepacke = this.authService.getWebSetting('schedule_package_type');
	  this.review_date = this.authService.getWebSetting('review_date');
	  this.validateaddReceiverForm();
	  console.log('fullpaked:  '+this.authPcake);
	  console.log('schedualepacke:  '+this.schedualepacke);
	  console.log('reviewDate:  '+this.review_date);
	  //this.caseMangment();


//this.authService.isAuthorized('dashboard');
	  //this.renderer.removeClass(document.body, 'bg-dark');
	  //this.renderer.setAttribute(document.body, 'id', 'page-top');
	  //this.renderer.setProperty(document.getElementsByTagName('base')[0], 'href', '/admin');
	 
  }
	/* Add New Receiver */
	validateaddReceiverForm(): void {
			this.addReceiverForm = this.formBuilder.group({
				referrer_id: ['', [Validators.required]],
				company_referrer_id: [''],
				receiver_type: [1, [Validators.required]],
		
			});
	}
	changeReferrerType(type) {
			if (type == 1) {
				this.addReceiverForm.get('referrer_id').setValidators([Validators.required]);
				this.addReceiverForm.get('company_referrer_id').setValidators(null);
				$('#AddReceiverModal .individual-referrers').show();
				$('#AddReceiverModal .company-referrers').hide();
			} else {
				this.addReceiverForm.get('referrer_id').setValidators(null);
				this.addReceiverForm.get('company_referrer_id').setValidators([Validators.required]);
				$('#AddReceiverModal .individual-referrers').hide();
				$('#AddReceiverModal .company-referrers').show();
			}
			this.addReceiverForm.get('referrer_id').updateValueAndValidity();
			this.addReceiverForm.get('company_referrer_id').updateValueAndValidity();
	}
	public selectedValue(e: any, name: any, form: any): void {
		form.patchValue({ [name]: e.value });
	}
	addReceiver(referrer) {
		if (referrer > 0) {
			if (this.addReceiverForm.invalid) { return; }
			var values = this.addReceiverForm.value;
			$("#AddReceiverModal").modal('hide');

			if (this.addReceiverForm.get('receiver_type').value == '2') {
				this.router.navigate(['./admin/receivers/add/' + values.company_referrer_id], { queryParams: { company: 1 } });
			} else {
				this.router.navigate(['./admin/receivers/add/' + values.referrer_id]);
			}
		} else {
			$("#AddReceiverModal").modal('hide');
			if (this.addReceiverForm.get('receiver_type').value == '2') {
				this.router.navigate(['./admin/receivers/add'], { queryParams: { company: 1 } });
			} else {
				this.router.navigate(['./admin/receivers/add']);
			}
		}
	}
	addNewReceiver() {
			$('#loader').show();
			this.receiversService.listReferrers().subscribe(
				data => {
					this.referrers = data.referrers;
					this.referrers.unshift({ id: '', text: "---Select Referrer---" });
					this.companyReferrers = data.company_referrers;
					this.companyReferrers.unshift({ id: '', text: "---Select Referrer---" });
					$("#AddReceiverModal").modal('show');
					$('#loader').hide();
				}
			);
		}
/* Check In Receiver */

//   caseMangment(){


// 	//CheckinCount
// 	this.authService.caseMangmentService(this.review_date).subscribe(
// 		result => {

// 			this.reviewReceiver = result;
// 			this.reviewReceiver = this.reviewReceiver.data;
// 			if(this.reviewReceiver[0]){
// 				$("#ReviewModel").modal("show");
// 			}
// 		}
// 	);
// }
  
viewRecord(id: number) {
	$('#loader').show();
	this.record_detail = [];
	this.receiver_schedule = [];
	this.receiversService.editReceiver(id).subscribe(
		result => {
			this.record_detail = result;
			$("#ViewDetailModal").modal('show');
			var receiver_removed_fields = this.authService.getWebSetting('receiver_removed_fields');
			setTimeout(function () {
				// remove_receiver_fields(receiver_removed_fields);
				$('#loader').hide();
			}, 100);
		}
	);
	this.receiversService.receiverSchedule(id).subscribe(
		result => {
			this.receiver_schedule = result;
		}
	);

}

addAction(id){
	$("#ReviewModel").modal('hide');

	this.router.navigate(['./admin/case-management-action/'+id]);
}


}
