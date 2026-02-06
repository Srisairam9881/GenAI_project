import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutoMLModel } from './auto-mlmodel';

describe('AutoMLModel', () => {
  let component: AutoMLModel;
  let fixture: ComponentFixture<AutoMLModel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AutoMLModel]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AutoMLModel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
