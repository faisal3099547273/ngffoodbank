import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { AuthenticationService } from '../../../authentication/authentication.service';
declare var $;

@Component({
  selector: 'app-settings',
  templateUrl: './all-setting.component.html',
  styleUrls: ['./all-setting.component.css']
})
export class AllSettingsComponent implements OnInit {
  title = 'Settings';
  constructor(private titleService: Title, private authService: AuthenticationService) { }

  ngOnInit() {
	  this.title = this.authService.generatePageTitle( this.title );
	  this.titleService.setTitle(this.title);
	  $('#loader').hide();
	  //this.authService.isAuthorized('settings');
	  //this.renderer.removeClass(document.body, 'bg-dark');
	  //this.renderer.setAttribute(document.body, 'id', 'page-top');
	  //this.renderer.setProperty(document.getElementsByTagName('base')[0], 'href', '/settings');
	 
  }

}
