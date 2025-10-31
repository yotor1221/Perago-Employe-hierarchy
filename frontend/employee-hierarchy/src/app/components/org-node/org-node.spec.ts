import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrgNodeComponent } from './org-node';
import { Router } from '@angular/router';

describe('OrgNodeComponent', () => {
  let component: OrgNodeComponent;
  let fixture: ComponentFixture<OrgNodeComponent>;
  let mockRouter: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    mockRouter = jasmine.createSpyObj(['navigate']);
    await TestBed.configureTestingModule({
      imports: [OrgNodeComponent],
      providers: [{ provide: Router, useValue: mockRouter }]
    }).compileComponents();
    fixture = TestBed.createComponent(OrgNodeComponent);
    component = fixture.componentInstance;
    component.node = { id: '1', name: 'Test', level: 0, expandable: false } as any;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});