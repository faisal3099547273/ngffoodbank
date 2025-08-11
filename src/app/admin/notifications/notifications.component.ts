import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { NotificationsService } from './notifications.service';
import { AuthenticationService } from '../../authentication/authentication.service';

declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-notification',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css'],
})
export class NotificationsComponent implements OnInit {
  title = 'All Notifications';
  notifications: any = [];
  masterSelected: boolean = false;
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  searchTerm: string;
  response: any;

  constructor( private titleService: Title, private route: ActivatedRoute, private router: Router, private notificationsService:NotificationsService, private authService:AuthenticationService ) { }
	
  ngOnInit() {
	$('#loader').show();
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
	let page = this.route.snapshot.params['page'];
	if( typeof page !== "undefined" ) this.page = page;
	this.listAllNotifications();
  }
  
  setPage(event:any){
    this.page = this.current_page = event.page;
	this.listAllNotifications();
  }
  
  viewNotification(notification){
	$('#loader').show();  
	let id = notification.id;  
	let url_link = notification.link;  
	this.notificationsService.updateStatus(id)
      .subscribe((result)=>{
		this.notificationsService.notifications_count--;
		$('#loader').hide();
		this.router.navigate(['./admin/'+url_link]);
    });
    
  }
  listAllNotifications(page = ''){
	$('#loader').show();
	if(page!== ''){
		this.page = 0;
	} 
    this.notificationsService.listNotifications(this.searchTerm, this.page)
      .subscribe((result)=>{
		this.response = result;
        this.notifications = this.response.data;
        this.total_item = this.response.total;
        this.item_per_page = this.response.per_page;
        this.current_page = this.response.current_page;
		table_responsive();
		$('#loader').hide();
    });	
  }	  


  selectAll() {
  this.notifications.forEach(notification => notification.selected = this.masterSelected);
}

checkIfAllSelected() {
  this.masterSelected = this.notifications.every(notification => notification.selected);
}

anySelected(): boolean {
  return this.notifications.some(notification => notification.selected);
}

deleteNotification(id: number) {
  if (!confirm("Are you sure you want to delete this notification?")) return;
  $('#loader').show();
  this.notificationsService.deleteNotification(id).subscribe((result) => {
    console.log(result);
    this.response = result;
    _notificaiton("success", this.response.message);
    this.listAllNotifications();
  });
}

deleteSelected() {
  const selectedIds = this.notifications.filter(n => n.selected).map(n => n.id);
  if (selectedIds.length === 0) return;

  if (!confirm("Are you sure you want to delete selected notifications?")) return;

  $('#loader').show();
  this.notificationsService.deleteMultipleNotifications(selectedIds).subscribe((result) => {
    this.response = result;
    _notificaiton("success",  this.response.message);
    this.listAllNotifications();
  });
}

}
