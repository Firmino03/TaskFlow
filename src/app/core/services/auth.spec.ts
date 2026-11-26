import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth';
import { AuthResponse, User } from '../models/user.model';
import { environment } from '../../../environments/environment';


describe('AuthService', () => {
  const apiUrl = environment.apiUrl;

  const dbUser = { id: '1', name: 'Karol', email: 'karol@taskflow.com', password: '123456' };

  let http: HttpTestingController;

  // Cria o service DEPOIS de preparar o localStorage.
  // Isso importa: o BehaviorSubject lê o storage no momento em que o service nasce.
  function createService(): AuthService {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    http = TestBed.inject(HttpTestingController);
    return TestBed.inject(AuthService);
  }

  beforeEach(() => localStorage.clear());

  afterEach(() => http?.verify());

  describe('login', () => {
    it('faz login com credenciais corretas e guarda a sessão', () => {
      const service = createService();
      let response: AuthResponse | undefined;

      service.login({ email: dbUser.email, password: '123456' }).subscribe(r => (response = r));

      // A API (json-server) devolve uma lista de usuários com aquele e-mail.
      http.expectOne(`${apiUrl}/users?email=karol%40taskflow.com`).flush([dbUser]);

      // A senha NUNCA pode voltar no objeto do usuário da sessão.
      expect(response?.user).toEqual({ id: '1', name: 'Karol', email: 'karol@taskflow.com' });
      expect(response?.token).toBe('fake-jwt-token-1');

      expect(localStorage.getItem('tf_token')).toBe('fake-jwt-token-1');
      expect(JSON.parse(localStorage.getItem('tf_user')!)).toEqual(response?.user);
      expect(service.isAuthenticated()).toBe(true);
      expect(service.getCurrentUser()?.name).toBe('Karol');
    });

    it('codifica o e-mail na URL (e-mails com "+" funcionam)', () => {
      const service = createService();

      service.login({ email: 'ana+teste@mail.com', password: 'x' }).subscribe({ error: () => {} });

      // Sem encodeURIComponent o "+" chegaria na API como espaço
      // e o usuário não seria encontrado.
      http.expectOne(`${apiUrl}/users?email=ana%2Bteste%40mail.com`).flush([]);
    });

    it('rejeita senha errada e não guarda nada', () => {
      const service = createService();
      let errorMessage = '';

      service
        .login({ email: dbUser.email, password: 'errada' })
        .subscribe({ error: (e: Error) => (errorMessage = e.message) });

      http.expectOne(`${apiUrl}/users?email=karol%40taskflow.com`).flush([dbUser]);

      expect(errorMessage).toBe('Credenciais inválidas');
      expect(localStorage.getItem('tf_token')).toBeNull();
      expect(service.isAuthenticated()).toBe(false);
    });

    it('rejeita e-mail que não existe', () => {
      const service = createService();
      let errorMessage = '';

      service
        .login({ email: 'ninguem@mail.com', password: '123456' })
        .subscribe({ error: (e: Error) => (errorMessage = e.message) });

      // lista vazia: nenhum usuário com esse e-mail
      http.expectOne(`${apiUrl}/users?email=ninguem%40mail.com`).flush([]);

      expect(errorMessage).toBe('Credenciais inválidas');
      expect(service.isAuthenticated()).toBe(false);
    });
  });

  describe('register', () => {
    it('cadastra via POST e já deixa o usuário logado', () => {
      const service = createService();
      const response: AuthResponse = {
        user: { id: 2, name: 'Ana', email: 'ana@mail.com' },
        token: 'token-da-api'
      };

      service.register({ name: 'Ana', email: 'ana@mail.com', password: '123456' }).subscribe();

      const req = http.expectOne(`${apiUrl}/register`);
      expect(req.request.method).toBe('POST');
      req.flush(response);

      expect(localStorage.getItem('tf_token')).toBe('token-da-api');
      expect(service.getCurrentUser()).toEqual(response.user);
    });
  });

  describe('logout', () => {
    it('limpa o storage e avisa os ouvintes que não há mais usuário', () => {
      localStorage.setItem('tf_token', 'abc');
      localStorage.setItem('tf_user', JSON.stringify({ id: '1', name: 'Karol', email: 'k@k.com' }));
      const service = createService();

      // Guardamos tudo que o BehaviorSubject emitir, para conferir a sequência.
      const emitted: (User | null)[] = [];
      service.currentUser$.subscribe(u => emitted.push(u));

      service.logout();

      expect(localStorage.getItem('tf_token')).toBeNull();
      expect(localStorage.getItem('tf_user')).toBeNull();
      expect(service.isAuthenticated()).toBe(false);

      // 1º valor: usuário vindo do storage (BehaviorSubject emite o valor atual
      // assim que alguém se inscreve). 2º valor: null, do logout.
      expect(emitted.length).toBe(2);
      expect(emitted[0]?.name).toBe('Karol');
      expect(emitted[1]).toBeNull();
    });
  });

  describe('sessão salva', () => {
    it('recupera o usuário do localStorage ao iniciar (continua logado após F5)', () => {
      localStorage.setItem('tf_token', 'abc');
      localStorage.setItem('tf_user', JSON.stringify({ id: '1', name: 'Karol', email: 'k@k.com' }));

      const service = createService();

      expect(service.isAuthenticated()).toBe(true);
      expect(service.getCurrentUser()?.name).toBe('Karol');
      expect(service.getToken()).toBe('abc');
    });

    it('começa deslogado quando o storage está vazio', () => {
      const service = createService();

      expect(service.isAuthenticated()).toBe(false);
      expect(service.getCurrentUser()).toBeNull();
    });
  });
});