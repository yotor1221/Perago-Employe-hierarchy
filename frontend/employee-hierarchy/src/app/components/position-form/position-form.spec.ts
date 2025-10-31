import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PositionFormComponent } from './position-form';
import { PositionService } from '../../Services/position.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { ReactiveFormsModule } from '@angular/forms';

describe('PositionFormComponent', () => {
  let component: PositionFormComponent;
  let fixture: ComponentFixture<PositionFormComponent>;
  let mockService: jasmine.SpyObj<PositionService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockRoute: jasmine.SpyObj<ActivatedRoute>;

  beforeEach(async () => {
    mockService = jasmine.createSpyObj(['getAllPositions', 'getPosition', 'createPosition', 'updatePosition']);
    mockRouter = jasmine.createSpyObj(['navigate']);
    mockRoute = jasmine.createSpyObj(['snapshot']);

    await TestBed.configureTestingModule({
      imports: [PositionFormComponent, ReactiveFormsModule],
      providers: [
        { provide: PositionService, useValue: mockService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockRoute }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(PositionFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form for create', () => {
    expect(component.isEdit).toBeFalse();
    expect(component.form.valid).toBeFalse();
  });

  // Add more tests as needed, e.g., for submit
});