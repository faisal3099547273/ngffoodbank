import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';;
import { ReceiverModule } from './receiver/receiver.module';

import { ReferrerRoutingModule } from './referrer-routing.module';
import { DashboardComponent } from './dashboard/dashboard.component';
import { LayoutComponent } from './layout/layout.component';
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';


@NgModule({
  declarations: [DashboardComponent, LayoutComponent, HeaderComponent, FooterComponent],
  imports: [
    CommonModule,
    ReferrerRoutingModule,
    ReceiverModule
  ]
})
export class ReferrerModule { }
