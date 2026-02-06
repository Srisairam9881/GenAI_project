import { Component, ChangeDetectorRef } from '@angular/core';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  standalone:false,
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home {
  constructor(public auth: AuthService) {}
}
