import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { HomeComponent } from '../app/components/home/home';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    HttpClientModule,
    HomeComponent
  ],
  template: `
    <app-home></app-home>
  `,
  styles: []
})
export class AppComponent {
  title = 'Organization Structure';
}