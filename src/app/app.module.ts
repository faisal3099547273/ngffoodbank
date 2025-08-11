import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AdminModule } from './admin/admin.module';
import { DonorsModule } from './admin/donors/donors.module';
import { StaffModule } from './admin/staff/staff.module';
import { UsersModule } from './admin/users/users.module';
import { CategoriesModule } from './admin/categories/categories.module';
import { ItemsModule } from './admin/items/items.module';
import { LocationsModule } from './admin/locations/locations.module';
import { StockModule } from './admin/stock/stock.module';
import { DonationsModule } from './admin/donations/donations.module';
import { CompaniesModule } from './admin/companies/companies.module';
import { ReceiversModule } from './admin/receivers/receivers.module';
import { ReferrersModule } from './admin/referrers/referrers.module';
import { ReportsModule } from './admin/reports/reports.module';
import { AuthenticationModule } from './authentication/authentication.module';
import { AuthenticationService } from './authentication/authentication.service';
import { ParcelsModule } from './admin/parcels/parcels.module';
import { DonationParcelsModuleV2 } from './admin/donation-parcels-v2/donation-parcels.module';
import { DonationParcelsModule } from './admin/donation-parcels/donation-parcels.module';
import { AppComponent } from './app.component';
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';
import { SettingsModule } from './admin/settings/settings.module';
import { AuthGuard } from './authentication/auth.guard';
import { TokenInterceptorService } from './authentication/token-interceptor.service';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { ReferrerModule } from './referrer/referrer.module';
import { WardsModule } from './admin/wards/wards.module';

@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    FooterComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    AuthenticationModule,
    AdminModule,
    DonorsModule,
    CompaniesModule,
    StaffModule,
    UsersModule,
    ReferrersModule,
    ItemsModule,
    LocationsModule,
    CategoriesModule,
    ReceiversModule,
    DonationsModule,
    DonationParcelsModuleV2,
    DonationParcelsModule,
    ReportsModule,
    ParcelsModule,
    SettingsModule,
    BsDatepickerModule.forRoot(),
    BrowserAnimationsModule,
    ReferrerModule,
    StockModule,
    WardsModule,
	//ReceiverModule,
  ],
  providers: [AuthGuard, 
	{
	  provide: HTTP_INTERCEPTORS,
	  useClass: TokenInterceptorService,
	  multi: true	
	}
  ],
  bootstrap: [AppComponent]
})
export class AppModule {
	public authService: AuthenticationService;
}
