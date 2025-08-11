import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthenticationService } from '../../authentication/authentication.service';
import { NotificationsService } from '../notifications/notifications.service';
declare var $: any;

@Component({
  selector: 'app-admin-header',
  templateUrl: './admin-header.component.html',
  styleUrls: ['./admin-header.component.css']
})
export class AdminHeaderComponent implements OnInit {
  username = '';
  logo_src = '';
  company_name = '';
  notifications:any;
  
  constructor(private router: Router, private notificationsService:NotificationsService, private authService: AuthenticationService) { }

  ngOnInit() {
	this.username = this.authService.getUsername();
	this.logo_src = this.authService.getWebSetting("logo");
	this.company_name = this.authService.getWebSetting("company_name");
	this.notificationsService.listLatestNotifications()
      .subscribe((result)=>{
        this.notifications = result;
        this.notificationsService.notifications_count = Object.keys(result).length;
		$('#loader').hide();
    });	
	
  }

  _navigate(url){
      if(url){
        this.router.navigate(['./admin/'+url]);
      }else{
          this.router.navigate(['./admin']);
      }
  }
  

  logout(){
	this.authService.logoutUser();
  }	
 
  updateStatus( notification ){
	$('#loader').show();  
	let id = notification.id;  
	let url_link = notification.link;  
	this.notificationsService.updateStatus(id)
      .subscribe((result)=>{
		this.notificationsService.notifications_count--;
		$('#loader').hide();
		this._navigate( url_link );
    });
  } 
  
}
