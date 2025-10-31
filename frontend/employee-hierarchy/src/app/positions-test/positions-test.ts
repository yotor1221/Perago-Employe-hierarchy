// import { Component } from '@angular/core';
// import { HttpClient, HttpClientModule } from '@angular/common/http'; // <-- import HttpClientModule
// import { CommonModule } from '@angular/common';

// @Component({
//   selector: 'app-positions-test',
//   standalone: true,
//   imports: [
//     CommonModule,
//     HttpClientModule  // <-- add this so HttpClient works
//   ],
//   templateUrl: './positions-test.html'
// })
// export class PositionsTestComponent {
//   positions: any[] = [];

//   constructor(private http: HttpClient) {
//     this.fetchPositions();
//   }

//   fetchPositions() {
//     this.http.get<any[]>('http://localhost:5294/api/positions').subscribe({
//       next: data => this.positions = data,
//       error: err => console.error('Error fetching positions:', err)
//     });
//   }

//   addTestPosition() {
//     this.positions.push({ name: 'Test Position', description: 'This is a test' });
//   }
// }
