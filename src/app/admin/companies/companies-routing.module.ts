import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from '../layout/layout.component';
import { AuthGuard } from '../../authentication/auth.guard';
import { ListCompanyComponent } from './list-company/list-company.component';
import { AddCompanyComponent  } from './add-company/add-company.component';
import { EditCompanyComponent  } from './edit-company/edit-company.component';

const routes: Routes = [
	{ path: 'admin/companies', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
            { path: '', component: ListCompanyComponent },
            { path: 'add', component: AddCompanyComponent },
            { path: ':page', component: ListCompanyComponent },
            { path: 'edit/:id', component: EditCompanyComponent },

         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CompaniesRoutingModule { }
