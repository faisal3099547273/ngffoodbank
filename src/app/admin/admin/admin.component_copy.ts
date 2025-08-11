import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { AuthenticationService } from '../../authentication/authentication.service';
import { environment } from '../../../environments/environment';
import { ReceiversService } from '../case-management/receivers.service';
import { ActivatedRoute, Router } from '@angular/router';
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
  constructor(private titleService: Title, private authService: AuthenticationService,private receiversService: ReceiversService,private router: Router) { }

  ngOnInit() {
	  this.title = this.authService.generatePageTitle( this.title );
	  this.titleService.setTitle(this.title);
	  $('#loader').hide();
	  //this.authService.isAuthorized('dashboard');
	  //this.renderer.removeClass(document.body, 'bg-dark');
	  //this.renderer.setAttribute(document.body, 'id', 'page-top');
	  //this.renderer.setProperty(document.getElementsByTagName('base')[0], 'href', '/admin');
	 
  }

  caseMangment(){


	//CheckinCount
	this.authService.caseMangmentService(this.review_date).subscribe(
		result => {

			this.reviewReceiver = result;
			this.reviewReceiver = this.reviewReceiver.data;
			if(this.reviewReceiver[0]){
				$("#ReviewModel").modal("show");
			}
		}
	);
}
  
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
