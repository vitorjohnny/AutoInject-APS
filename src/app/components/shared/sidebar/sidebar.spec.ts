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

  it('should render the section labels of the navigation', () => {
    const secoes = (fixture.nativeElement as HTMLElement).querySelectorAll('nav p');
    expect(secoes.length).toBe(5);
    expect(secoes[0].textContent?.trim()).toBe('Administração');
  });

  it('should render every link, including the sub pages', () => {
    const links = (fixture.nativeElement as HTMLElement).querySelectorAll('nav a');
    expect(links.length).toBe(11);
    expect(links[0].textContent?.trim()).toBe('Dashboard');
    expect(links[0].getAttribute('href')).toBe('/dashboard');
    expect(links[10].getAttribute('href')).toBe('/configuracoes');
  });

  it('should render a lucide icon per menu link', () => {
    const icons = (fixture.nativeElement as HTMLElement).querySelectorAll('nav a svg');
    expect(icons.length).toBe(11);
    expect(icons[0].querySelectorAll('path, rect, circle').length).toBeGreaterThan(0);
  });

  it('should collapse a group when its title is toggled', async () => {
    const grupo = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'nav button[aria-expanded]',
    );
    expect(grupo?.getAttribute('aria-expanded')).toBe('true');

    grupo!.click();
    await fixture.whenStable();

    const links = (fixture.nativeElement as HTMLElement).querySelectorAll('nav a');
    expect(links.length).toBe(8);
    expect(grupo?.getAttribute('aria-expanded')).toBe('false');
  });

  it('should use a wider desktop sidebar to fit the labels', () => {
    const aside = (fixture.nativeElement as HTMLElement).querySelector('aside');
    expect(aside).toBeTruthy();
    expect(aside?.classList.contains('lg:w-[230px]')).toBe(true);
  });
});
