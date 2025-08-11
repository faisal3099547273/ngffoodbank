import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthenticationService } from '../../authentication/authentication.service';

declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-no-record-found',
  templateUrl: './no-record-found.component.html',
  styleUrls: ['./no-record-found.component.css']
})
export class NoRecordsComponent implements OnInit {
  title = 'No records found';
	
  constructor(private titleService: Title, private route: ActivatedRoute, private router: Router, private authService: AuthenticationService) { }

  ngOnInit() {
		$('#loader').show();
		this.title = this.authService.generatePageTitle( this.title );
		this.titleService.setTitle(this.title);
  }
}
