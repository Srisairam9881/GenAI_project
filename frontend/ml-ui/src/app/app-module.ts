import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { LoginComponent } from './auth/login-component/login-component';
import { SignupComponent } from './auth/signup-component/signup-component';
import { Home } from './dashboard/home/home';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { NavbarComponent } from './shared/navbar-component/navbar-component';
import { authInterceptorProviders } from './interceptors/auth.interceptor';
import { HomePage } from './public/home-page/home-page';
import { SideNavbar } from './dashboard/side-navbar/side-navbar';
import { DataCleaningProcess } from './dashboard/data-cleaning-process/data-cleaning-process';
import { MainDashboard } from './dashboard/main-dashboard/main-dashboard';
import { AutoMLModel } from './dashboard/auto-mlmodel/auto-mlmodel';
import { OverviewCleanedData } from './dashboard/overview-cleaned-data/overview-cleaned-data';
import { Chatbot } from './dashboard/chatbot/chatbot';
import { NotFoundComponent } from './shared/not-found-component/not-found-component';

@NgModule({
  declarations: [
    App,
    LoginComponent,
    SignupComponent,
    Home,
    NavbarComponent,
    HomePage,
    SideNavbar,
    DataCleaningProcess,
    MainDashboard,
    AutoMLModel,
    OverviewCleanedData,
    Chatbot,
    NotFoundComponent
  ],
  imports: [
    BrowserModule,
    FormsModule,
    HttpClientModule,
    AppRoutingModule,
    ReactiveFormsModule
  ],
  providers: [authInterceptorProviders],
  bootstrap: [App]
})
export class AppModule { }
