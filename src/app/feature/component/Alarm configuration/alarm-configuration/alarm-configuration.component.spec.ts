import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlarmConfigurationComponent } from './alarm-configuration.component';

describe('AlarmConfigurationComponent', () => {
  let component: AlarmConfigurationComponent;
  let fixture: ComponentFixture<AlarmConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlarmConfigurationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AlarmConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
