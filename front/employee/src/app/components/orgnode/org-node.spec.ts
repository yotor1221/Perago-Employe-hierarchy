import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrgNodeComponent } from './org-node';

describe('OrgNodeComponent', () => {
  let component: OrgNodeComponent;
  let fixture: ComponentFixture<OrgNodeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrgNodeComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(OrgNodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
