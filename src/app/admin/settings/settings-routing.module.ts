import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from '../layout/layout.component';
import { AuthGuard } from '../../authentication/auth.guard';
import { AllSettingsComponent } from './all-setting/all-setting.component';
import { GeneralSettingsComponent } from './general-setting/general-setting.component';



const routes: Routes = [
	{ path: 'admin/settings', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
            { path: '', component: AllSettingsComponent },
            { path: 'general', component: GeneralSettingsComponent },
         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SettingsRoutingModule { }
