import { Component, OnInit, Renderer2 } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { AuthenticationService } from '../../../authentication/authentication.service';
declare var $;

@Component({
  selector: 'app-reports',
  templateUrl: './all-reports.component.html',
  styleUrls: ['./all-reports.component.css']
})
export class AllReportsComponent implements OnInit {
  title = 'Reports';
  constructor(private titleService: Title, private renderer: Renderer2, private authService: AuthenticationService) { }

  ngOnInit() {
	  this.title = this.authService.generatePageTitle( this.title );
	  this.titleService.setTitle(this.title);
	  $('#loader').hide();
	  //this.authService.isAuthorized('reports');
	  //this.renderer.removeClass(document.body, 'bg-dark');
	  //this.renderer.setAttribute(document.body, 'id', 'page-top');
	  //this.renderer.setProperty(document.getElementsByTagName('base')[0], 'href', '/reports');
	 
  }

}
