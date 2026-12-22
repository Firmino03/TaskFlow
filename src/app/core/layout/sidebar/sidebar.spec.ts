import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { SidebarComponent } from './sidebar';

describe('SidebarComponent', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('tf_token', 'fake-jwt-token-1');
    // o AuthService lê o usuário do storage quando nasce, então preparamos antes
    localStorage.setItem('tf_user', JSON.stringify({ id: 1, name: 'Karol', email: 'k@k.com' }));

    TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
  });

  it('mostra o nome do usuário logado', async () => {
    const fixture = TestBed.createComponent(SidebarComponent);
    fixture.detectChanges(); // renderiza o template (o pipe async assina aqui)
    await fixture.whenStable();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Karol');
  });

  it('ao sair, limpa a sessão e vai para /login', async () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(SidebarComponent);

    fixture.componentInstance.logout();

    expect(localStorage.getItem('tf_token')).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });
});