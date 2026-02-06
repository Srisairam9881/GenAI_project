import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OverviewCleanedData } from './overview-cleaned-data';

describe('OverviewCleanedData', () => {
  let component: OverviewCleanedData;
  let fixture: ComponentFixture<OverviewCleanedData>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OverviewCleanedData]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OverviewCleanedData);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
