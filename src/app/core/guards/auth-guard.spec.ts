import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { authGuard } from './auth-guard';

describe('authGuard', () => {
  // O guard recebe a rota e o estado, mas este não usa nenhum dos dois.
  const route = {} as ActivatedRouteSnapshot;
  const state = {} as RouterStateSnapshot;

  function runGuard() {
    return TestBed.runInInjectionContext(() => authGuard(route, state));
  }

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
  });

  it('libera a rota quando existe token', () => {
    localStorage.setItem('tf_token', 'fake-jwt-token-1');

    expect(runGuard()).toBe(true);
  });

  it('redireciona para /login quando não há token', () => {
    const result = runGuard();
    const router = TestBed.inject(Router);

    // Quando bloqueia, o guard devolve um UrlTree; serializeUrl transforma em texto.
    expect(result).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(result as UrlTree)).toBe('/login');
  });
});