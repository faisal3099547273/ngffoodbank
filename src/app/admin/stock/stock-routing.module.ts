import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from '../layout/layout.component';
import { AuthGuard } from '../../authentication/auth.guard';
import { ListStockComponent } from './list-stock/list-stock.component';
import { AddStockComponent  } from './add-stock/add-stock.component';
import { EditStockComponent  } from './edit-stock/edit-stock.component';

const routes: Routes = [
	{ path: 'admin/stock', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
            { path: '', component: ListStockComponent },
            { path: 'add', component: AddStockComponent },
            { path: ':id', component: ListStockComponent },
            { path: ':page', component: ListStockComponent },
            { path: 'edit/:id', component: EditStockComponent },
         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StockRoutingModule { }
