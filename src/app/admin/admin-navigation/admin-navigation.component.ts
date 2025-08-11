import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthenticationService } from '../../authentication/authentication.service';

@Component({
  selector: 'app-admin-navigation',
  templateUrl: './admin-navigation.component.html',
  styleUrls: ['./admin-navigation.component.css']
})
export class AdminNavigationComponent implements OnInit {
  username = '';
  schedualepacke:any = '';
  authPcake:any = '';
  setsubPacked:any = '';
  constructor(private router: Router, private authService:AuthenticationService) { }

  ngOnInit() {
	this.username = this.authService.getUsername();
  this.authPcake = this.authService.getWebSetting('package');
  this.schedualepacke = this.authService.getWebSetting('schedule_package_type');
  // console.log('fullpaked:  '+this.authPcake);
  // console.log('subpaked:  '+this.schedualepacke);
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
 
  
}
