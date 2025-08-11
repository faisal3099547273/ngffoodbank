import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { DashboardService } from './dashboard.service';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthenticationService } from '../../authentication/authentication.service';
declare var require: any;
declare function _notificaiton(status, message): any;
declare var $;
var Highcharts = require('highcharts'); 
require('highcharts/modules/exporting')(Highcharts);  

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  title = 'Dashboard';
  response: any;
  date_range: any = [];
  total_donors: number = 0;
  total_donations: number = 0;
  total_donation_outgoing: number = 0;
  total_volunteers: number = 0;
  total_receivers: number = 0;
  total_referrals: number = 0;
  total_employees: number = 0;
  total_users: number = 0;
  chart1: any = '';
  chart2: any = '';
    
  // Donated Parcel Graph
  donatedParcelMonthArray = [];
  donatedParcelDataArray = [];
  donationReceivedMonthArray = [];
  donationReceivedDataArray = [];
  
  constructor(private router: Router, private dashboardService:DashboardService, private titleService: Title, private authService:AuthenticationService) { }

  ngOnInit() {
	  $('#loader').show();
      this.title = this.authService.generatePageTitle( this.title );
	  this.titleService.setTitle(this.title);
      this.initCharts();
      this.loadChartData();
  }	 
   
  _navigate(url){
      if(url){
        this.router.navigate(['./admin/'+url]);
      }else{
          this.router.navigate(['./admin']);
      }
  }
  
  
  initCharts(){
      if ( this.authService.hasPermission('dashboard::donated_parcels_chart') ){
        this.chart2 = Highcharts.chart('donated-parcels', {
            title: {
                text: 'Outgoing Donations'
            },
            xAxis: {
                categories: []
            },
            series: [{
                name: 'Outgoing Donations',
                type: 'column',
                colorByPoint: true,
                data: [],
                showInLegend: false
            }]
        });
		$("#donated-parcels").parent('.col').show();
      }
      
      if ( this.authService.hasPermission('dashboard::donation_received_chart') ){
        this.chart1 = Highcharts.chart('donation-received', {
            chart: {
                type: 'spline'
            },
            title: {
                text: 'Incoming Donations'
            },
            xAxis: {
                categories: []
            },
            yAxis: {
                title: {
                    text: 'Total Donations'
                }
            },
            tooltip: {
                crosshairs: true,
                shared: true
            },
            plotOptions: {
                spline: {
                    marker: {
                        radius: 4,
                        lineColor: '#666666',
                        lineWidth: 1
                    }
                }
            },
            series: [{
                name: 'Donations',
                marker: {
                    symbol: 'diamond'
                },
                data: []
            }],
            
            exporting: {
              filename: 'Incoming Donations Graph',
              buttons: {
                  contextButton: {
                      menuItems: [
                        'downloadJPEG',
                        'printChart',
                        {
                            text: 'Download Chart PDF',
                            onclick: function () {
                                this.exportChart({
                                    type: 'application/pdf'
                                });
                            }
                        },
                        /**{
                            text: 'Donation by Week',
                            onclick: this.reloadIncomingDonation('weekly')
                        },
                        {
                            text: 'Donation by Month',
                            onclick: this.reloadIncomingDonation("monthly")
                        },
                        {
                            text: 'Donation by Year',
                            onclick: this.reloadIncomingDonation("yearly")
                        }**/
                      ]
                  }
              }
          }
            
            
        });
		$("#donated-parcels").parent('.col').show();
      }
  }
  
  reloadIncomingDonation(type:any){
      return;
      //console.log(this.response);
      //this.loadDonationReceivedData();
      
  }
  
  
  loadChartData(){
      this.dashboardService.getDashboardStatistics( this.date_range, "" ).subscribe(
		res => {
			//console.log(res);
			this.response = res;
			this.loadStatistics();
			this.loadDonationReceivedData();
			this.loadDonatedParcelData();
		},
		err => {
			if( err instanceof HttpErrorResponse ){
				if( err.status == 422 ){
					_notificaiton("error", err.error);
				}else{
					_notificaiton("error", err.statusText);
				}
			}
		},
		() => {
			$('#loader').hide();
		}
	  );
  }
  
  loadStatistics(){
      //console.log("Load Statistics");
      //console.log(this.response);
      this.total_donors = this.response.total_donors;
      this.total_donations = this.response.total_donations;
      this.total_donation_outgoing = this.response.total_donation_outgoing;
      this.total_receivers = this.response.total_receivers;
      this.total_referrals = this.response.total_referrals;
      this.total_volunteers = this.response.total_volunteers;
      this.total_employees = this.response.total_employees;
      this.total_users = this.response.total_users;
  }
  
  loadDonationReceivedData(){
      //console.log("Load Donated");
      //console.log(this.response);
      if ( this.authService.hasPermission('dashboard::donation_received_chart') ){
        this.response.donation_received.map( 
          (ele) => {
              this.donationReceivedMonthArray.push(ele.month+' '+ele.year);
              this.donationReceivedDataArray.push(ele.data);
        });
        
        this.chart1.update({
            xAxis: {
                categories: this.donationReceivedMonthArray
            },
            series: [{
                data: this.donationReceivedDataArray,
            }]
        }); 
      }
  }
  
  loadDonatedParcelData(){
      if ( this.authService.hasPermission('dashboard::donated_parcels_chart') ){
        this.response.donated_parcel.map( 
          (ele) => {
              this.donatedParcelMonthArray.push(ele.month+' '+ele.year);
              this.donatedParcelDataArray.push(ele.data);
        });            
      
        this.chart2.update({
            xAxis: {
                categories: this.donatedParcelMonthArray
            },
            series: [{
                type: 'column',
                colorByPoint: true,
                data: this.donatedParcelDataArray,
                showInLegend: false
            }]
        });
      }
  }
  
  onDateRangeValueChange(value: Date): void {
    this.date_range = value;
    //console.log( this.date_range );
    let result = [];
    if( this.date_range.length > 0 ){
      this.date_range.forEach(function(value, index){
          result[index] = value.toLocaleDateString();
      });
    }
    this.date_range = result;
    this.loadChartData();
  }
  

}
