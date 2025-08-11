import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { DashboardService } from './dashboard.service';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthenticationService } from '../../authentication/authentication.service';
declare var require: any;
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
	title = 'Dashboard';
	parcels_delivered: number = 0;
	parcels_no_answer: number = 0;
	response: any;
	constructor(private router: Router, private dashboardService:DashboardService, private titleService: Title, private authService: AuthenticationService) { }

	ngOnInit() {
        this.router.navigate(['referrer/receiver']);
		this.title = this.authService.generatePageTitle( this.title );
		this.titleService.setTitle(this.title);
		$('#loader').hide();
	}

}
