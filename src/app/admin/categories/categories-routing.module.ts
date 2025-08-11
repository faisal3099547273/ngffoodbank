import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from '../layout/layout.component';
import { AuthGuard } from '../../authentication/auth.guard';
import { ListCategoryComponent } from './list-category/list-category.component';
import { AddCategoryComponent  } from './add-category/add-category.component';
import { EditCategoryComponent  } from './edit-category/edit-category.component';

const routes: Routes = [
	{ path: 'admin/categories', component:LayoutComponent, canActivate:[AuthGuard],
         children: [
            { path: '', component: ListCategoryComponent },
            { path: 'add', component: AddCategoryComponent },
            { path: 'edit/:id', component: EditCategoryComponent },

         ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CategoriesRoutingModule { }
