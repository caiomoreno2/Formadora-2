// src/app/home/home.page.ts

import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonIcon,
} from '@ionic/angular/standalone';
import { Router, RouterLink } from '@angular/router';
// 💡 MELHORIA: Importe apenas o serviço Auth. O método signInWithEmailAndPassword 
// é acessado via 'this.auth', mas o AngularFire expõe como função standalone
// Para seguir a documentação do AngularFire (v7+), manterei a importação da função,
// mas vou usá-la de forma mais explícita.
import { Auth, signInWithEmailAndPassword } from '@angular/fire/auth'; 
import { CommonModule } from '@angular/common'; 
import { addIcons } from 'ionicons'; 
import { mailOutline, lockClosedOutline } from 'ionicons/icons'; 


// 1. Registra os ícones
addIcons({ mailOutline, lockClosedOutline });

@Component({
  standalone: true,
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [
    FormsModule,
    IonContent,
    IonIcon,
    RouterLink,
    CommonModule
  ]
})
export class HomePage {

  email: string = '';
  password: string = '';

  // 💡 CORREÇÃO DO AVISO: O serviço 'Auth' é injetado no construtor. 
  // O Angular garante que o Injection Context é válido aqui.
  constructor(
    private auth: Auth,
    private router: Router
  ) {}

  async login() {
    try {
      if (!this.email || !this.password) {
        alert('Por favor, preencha o e-mail e a senha.');
        return; 
      }
      
      // 🎯 CHAMADA CORRETA: O AngularFire (v7+) usa signInWithEmailAndPassword como uma função 
      // que recebe o serviço 'auth' injetado como primeiro argumento, resolvendo 
      // o problema do Injection Context/Zones.
      await signInWithEmailAndPassword(this.auth, this.email, this.password);
      
      // SUCESSO: Navega se o login for válido
      this.router.navigate(['/inicial']); 
      
    } catch (err: any) {
      console.error(err);
      
      const errorMessage = this.getFirebaseErrorMessage(err);
      // Feedback para o usuário após erro 400 (Bad Request)
      alert(`Erro no Login: ${errorMessage}`);
    }
  }

  // Função auxiliar para melhorar a mensagem de erro, tratando o erro 400.
  private getFirebaseErrorMessage(error: any): string {
    switch (error.code) {
      case 'auth/invalid-email':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'E-mail ou senha incorretos.'; 
      case 'auth/too-many-requests':
        return 'Muitas tentativas falhas. Tente novamente mais tarde.'; 
      // Códigos de erro genéricos que podem ocorrer
      case 'auth/network-request-failed':
        return 'Falha na conexão de rede. Verifique sua internet.';
      default:
        // Captura o erro 400 não mapeado ou outros erros.
        return 'Ocorreu um erro desconhecido no login. Tente novamente.';
    }
  }
}