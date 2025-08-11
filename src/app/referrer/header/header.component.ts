import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthenticationService } from '../../authentication/authentication.service';
declare var $: any;

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  username = '';
  logo_src = '';
  company_name = '';
  constructor(private router: Router, private authService: AuthenticationService) { }

  ngOnInit() {
	this.username = this.authService.getUsername();
	this.logo_src = this.authService.getWebSetting("logo");
	this.company_name = this.authService.getWebSetting("company_name");
  }
  
  _navigate(url){
      if(url){
        this.router.navigate(['./referrer/'+url]);
      }else{
          this.router.navigate(['./referrer']);
      }
  }

  logout(){
	this.authService.logoutUser();
  }	

}
