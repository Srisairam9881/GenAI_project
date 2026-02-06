import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './auth/login-component/login-component';
import { SignupComponent } from './auth/signup-component/signup-component';
import { AuthGuard } from './guards/auth.guard';
import { MainDashboard } from './dashboard/main-dashboard/main-dashboard';
import { Home } from './dashboard/home/home';
import { DataCleaningProcess } from './dashboard/data-cleaning-process/data-cleaning-process';
import { AutoMLModel } from './dashboard/auto-mlmodel/auto-mlmodel';
import { OverviewCleanedData } from './dashboard/overview-cleaned-data/overview-cleaned-data';
import { HomePage } from './public/home-page/home-page';
import { AuthRedirectGuard } from './guards/auth-redirect.guard';
import { NotFoundComponent } from './shared/not-found-component/not-found-component';


const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [AuthRedirectGuard]},
  { path: 'signup', component: SignupComponent,canActivate: [AuthRedirectGuard] },
  { path: '', redirectTo: 'homepage', pathMatch: 'full' },
  {path:'homepage',component:HomePage,canActivate: [AuthRedirectGuard]},


  {
  path: 'dashboard',
  component: MainDashboard,
  canActivate: [AuthGuard],
  children: [

    // default dashboard page
    {
      path: '',
      redirectTo: 'user-dashboard',
      pathMatch: 'full'
    },

    // home / overview page
    {
      path: 'user-dashboard',
      component: Home
    },

    // dataset cleaning
    {
      path: 'dataset',
      component: DataCleaningProcess
    },
    // overview cleaned dataset
    {
      path: 'cleaned-dataset-overview',
      component: OverviewCleanedData
    },

    // automl
    {
      path: 'automl',
      component: AutoMLModel
    },
  ]
},

 // page not found
  { path: '**', component: NotFoundComponent }

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
