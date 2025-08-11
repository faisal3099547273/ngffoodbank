import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ReceiversService } from '../receivers.service';
import { Select2OptionData } from 'ng2-select2';
import { AuthenticationService } from '../../../authentication/authentication.service';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare function remove_receiver_fields(fields): any;
declare function formatDate(date, format): any;
declare var $;

@Component({
  selector: 'app-list-receiver',
  templateUrl: './list-receiver.component.html',
  styleUrls: ['./list-receiver.component.css']
})
export class ListReceiverComponent implements OnInit {
  title = 'All Receivers';
  package_type:any = ''; 
  addReceiverForm: FormGroup;
  receivers: any = [];
  referrers: Array<Select2OptionData>;
  companyReferrers: Array<Select2OptionData>;
  public startValue: string = '';
  public companyStartValue: string = '';
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  private from_page:number;
  private to_page:number;
  searchTerm: string;
  response: any;
  record_detail: any = [];
  receiver_schedule: any = [];
  today:any = formatDate(new Date(), 'ymd');

  constructor( private titleService: Title, private route: ActivatedRoute, private router: Router, private receiversService:ReceiversService, private formBuilder:FormBuilder, private authService:AuthenticationService) { }
	
  ngOnInit() {
	$('#loader').show();
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
	let page = this.route.snapshot.params['page'];
	if( typeof page !== "undefined" ) this.page = page;
	this.listAllReceiver();
	this.validateaddReceiverForm();
	let add = this.route.snapshot.queryParams['add'];
	if( typeof add !== "undefined" ){
		console.log('sff');
		this.addNewReceiver();
	}
	this.package_type =  this.authService.getWebSetting('schedule_package_type');
  }
  handleDonationLimitError() {
    alert('Maximum donation limit exceeded.');
  }
 setPage(event:any){
    this.page = this.current_page = event.page;
	this.listAllReceiver();
  }
	
  validateaddReceiverForm():void{
	  this.addReceiverForm = this.formBuilder.group({
			referrer_id: ['', [Validators.required]],
			company_referrer_id: [''],
			receiver_type: [1, [Validators.required]],
	  });
  }
	
  listAllReceiver(page = ''){
	$('#loader').show();
	if(page!== ''){
		this.page = 0;
	}  
    this.receiversService.listReceiver(this.searchTerm, this.page)
      .subscribe((result) => {
			this.response = result;
			this.receivers = this.response.data;
			this.total_item = this.response.total;
			this.item_per_page = this.response.per_page;
			this.current_page = this.response.current_page;
			this.from_page = this.response.from;
			this.to_page = this.response.to;
			table_responsive();
			$('#loader').hide();
		},() => {
			$('#loader').hide();
		});	
		
  }

  getReceiverPlanTitle(receiver: any): string {
	  if (receiver.receiverplan[0]) {
		  let word = receiver.receiverplan[0].title;
				  return word[0].toUpperCase() + word.substr(1).toLowerCase();
		//return  receiver.receiverplan[0].title;
	  }else{

		return 'No Plan';
	  }

  }



  editReceiver(id: number){
	$('#loader').show();  
	this.router.navigate(['./admin/receivers/edit', id]);
  }
  
  addNewReceiver(){
	$('#loader').show();  
	this.receiversService.listReferrers().subscribe(
		  data => {
			this.referrers = data.referrers;
			this.referrers.unshift({id: '', text: "---Select Referrer---"});
			this.companyReferrers = data.company_referrers;
			this.companyReferrers.unshift({id: '', text: "---Select Referrer---"});
			$("#AddReceiverModal").modal('show');
			$('#loader').hide();
		  }
	);
  }
  viewHistory(id: number){
		$('#loader').show();
		this.record_detail = [];
		this.receiversService.editReceiver(id).subscribe(
			result => {
				this.record_detail = result;
				$("#ReferralHistoryModal").modal('show');
				$('#loader').hide(); 
			}
		);
	}
   
  changeReferrerType( type ){
	  if(type == 1){
		  this.addReceiverForm.get('referrer_id').setValidators([Validators.required]);
		  this.addReceiverForm.get('company_referrer_id').setValidators(null);
		  $('#AddReceiverModal .individual-referrers').show();
		  $('#AddReceiverModal .company-referrers').hide();
	  }else{
		  this.addReceiverForm.get('referrer_id').setValidators(null);
		  this.addReceiverForm.get('company_referrer_id').setValidators([Validators.required]);
		  $('#AddReceiverModal .individual-referrers').hide();
		  $('#AddReceiverModal .company-referrers').show();
	  }
	  this.addReceiverForm.get('referrer_id').updateValueAndValidity();
	  this.addReceiverForm.get('company_referrer_id').updateValueAndValidity();
  }
  
  addReceiver(referrer){
		if(referrer > 0){
			if (this.addReceiverForm.invalid) { return; }
			var values = this.addReceiverForm.value;
			$("#AddReceiverModal").modal('hide');
			
			if( this.addReceiverForm.get('receiver_type').value == '2' ){
				this.router.navigate(['./admin/receivers/add/'+values.company_referrer_id], { queryParams: {company: 1} });
			}else{
				this.router.navigate(['./admin/receivers/add/'+values.referrer_id]);
			}
		} else {
			$("#AddReceiverModal").modal('hide');
			if( this.addReceiverForm.get('receiver_type').value == '2' ){
				this.router.navigate(['./admin/receivers/add'], { queryParams: {company: 1} });				
			}else{
				this.router.navigate(['./admin/receivers/add']);
			}
		}
  }
   allDonationParcels(receiverid){
	this.router.navigate(['./admin/donation-parcels'], { queryParams: { receiver: receiverid } });
  } 
  deleteReceiver(id: number){
		if( window.confirm('Are you sure you want to delete this receiver?') ){
			this.receiversService.deleteReceiver(id).subscribe(
				result => {
					if( result.success ){
							_notificaiton("success", result.message)
							this.listAllReceiver();
					}else{
							_notificaiton("error", result.message)
					}
				}
			);
		}
  }

  public selectedValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.value});
  }
 

  

  
viewRecord(id: number){
	$('#loader').show();
	this.record_detail = [];
	this.receiver_schedule = [];
	this.receiversService.editReceiver(id).subscribe(
		result => {
			this.record_detail = result;
			$("#ViewDetailModal").modal('show');
			var receiver_removed_fields = this.authService.getWebSetting('receiver_removed_fields');
			setTimeout(function(){
				remove_receiver_fields(receiver_removed_fields);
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
changeReceiverStatus(id, event, referrers){
	$('#loader').show(); 
	let status = event.target.value.trim();
	let formData = new FormData();
	formData.append('status', status);
	if(referrers.length > 0 && status == 1){
		formData.append('referral_id', referrers[0].pivot.id);
	}
	this.receiversService.updateReceiverStatus(id, formData).subscribe(
		res => {
			this.response = res;
			if( res.success ){
				this.listAllReceiver();
				_notificaiton("success", this.response.message );
			}else{
				_notificaiton("error", this.response.message);
			}
			$('#loader').hide();  
		},
		 err => {
			$('#loader').hide();
			if( err.status == 422 ){
				_notificaiton("error", err.error);
			}else{
				_notificaiton("error", err.statusText);
			}
		 }
	);
	
}
 changeReferralStatus(id, referrer_id, receiver_id, event){
	let status = event.target.value.trim();
	let formData = new FormData();
	formData.append('status', status);
	this.receiversService.updateReferralStatus(id, referrer_id, receiver_id, formData).subscribe(
		res => {
			this.response = res;
			if( res.success ){
				_notificaiton("success", this.response.message );
			}else{
				_notificaiton("error", this.response.message);
			}
			this.listAllReceiver();
			this.receiversService.editReceiver(this.record_detail.id).subscribe(
				result => {
					this.record_detail = result;
				}
			);
			$('#loader').hide();  
		},
		 err => {
			$('#loader').hide();
			if( err.status == 422 ){
				_notificaiton("error", err.error);
			}else{
				_notificaiton("error", err.statusText);
			}
		 }
	);
	
} 
  
}