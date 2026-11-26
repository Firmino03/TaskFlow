import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { authInterceptor } from './auth-interceptor';

/*
  O interceptor "intercepta" TODA requisição antes de ela sair. Para testar,
  registramos ele no HttpClient (withInterceptors), fazemos uma chamada
  qualquer e olhamos os cabeçalhos que o carteiro falso recebeu.
*/
describe('authInterceptor', () => {
  let client: HttpClient;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting()
      ]
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('adiciona o header Authorization quando há token', () => {
    localStorage.setItem('tf_token', 'meu-token');

    client.get('/qualquer-coisa').subscribe();

    const req = http.expectOne('/qualquer-coisa');
    expect(req.request.headers.get('Authorization')).toBe('Bearer meu-token');
    req.flush({});
  });

  it('não adiciona o header quando não há token', () => {
    client.get('/qualquer-coisa').subscribe();

    const req = http.expectOne('/qualquer-coisa');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });
});