import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataCleaningProcess } from './data-cleaning-process';

describe('DataCleaningProcess', () => {
  let component: DataCleaningProcess;
  let fixture: ComponentFixture<DataCleaningProcess>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DataCleaningProcess]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DataCleaningProcess);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
