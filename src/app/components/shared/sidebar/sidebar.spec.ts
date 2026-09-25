import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SidebarComponent } from './sidebar';

describe('Sidebar', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the menu items for the main sidebar navigation', () => {
    const links = (fixture.nativeElement as HTMLElement).querySelectorAll('nav a');
    expect(links.length).toBe(9);
  });

  it('should use a wider desktop sidebar to fit the labels', () => {
    const aside = (fixture.nativeElement as HTMLElement).querySelector('aside');
    expect(aside).toBeTruthy();
    expect(aside?.classList.contains('lg:w-[230px]')).toBe(true);
  });

  it('should render a lucide icon per menu item', () => {
    const icons = (fixture.nativeElement as HTMLElement).querySelectorAll('nav a svg');
    expect(icons.length).toBe(9);
    expect(icons[0].querySelectorAll('path, rect, circle').length).toBeGreaterThan(0);
  });
});
